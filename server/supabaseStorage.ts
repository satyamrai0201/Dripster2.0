import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import type {
  Address, InsertAddress, InsertOrder, InsertProduct, InsertUser, InsertWishlistItem,
  InsertWardrobeItem, Order, Product, User, WishlistItem, WardrobeItem,
} from "@shared/schema";
import type { Gender, ProductCategory, Size } from "../client/src/types";
import type { FirebaseIdentity } from "./auth/firebaseIdToken.js";
import type { IStorage } from "./storage.js";

function toDatabase(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toDatabase);
  if (!value || typeof value !== "object" || value instanceof Date) return value;

  return Object.fromEntries(Object.entries(value as Record<string, unknown>)
    .filter(([, entry]) => entry !== undefined)
    .map(([key, entry]) => [key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`), toDatabase(entry)]));
}

function fromDatabase<T>(value: unknown): T {
  if (Array.isArray(value)) return value.map(item => fromDatabase(item)) as T;
  if (!value || typeof value !== "object") return value as T;

  return Object.fromEntries(Object.entries(value as Record<string, unknown>)
    .map(([key, entry]) => [key.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase()), fromDatabase(entry)])) as T;
}

function unwrap<T>(result: { data: unknown; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return fromDatabase<T>(result.data);
}

export class SupabaseStorage implements IStorage {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async getOrCreateFirebaseUser(identity: FirebaseIdentity): Promise<User> {
    const existing = await this.client.from("users").select("*")
      .eq("firebase_uid", identity.uid).maybeSingle();

    if (existing.error) throw new Error(existing.error.message);
    if (existing.data) {
      const current = fromDatabase<User>(existing.data);
      const patch: Partial<User> = {
        firebaseUid: identity.uid,
        name: identity.name || current.name,
        email: identity.email || current.email,
        profilePicture: identity.picture || current.profilePicture,
      };
      if (identity.role === "admin") patch.role = "admin";
      const updated = await this.client.from("users").update(toDatabase(patch))
        .eq("id", current.id).select("*").single();
      return unwrap<User>(updated);
    }

    const email = identity.email || `${identity.uid}@firebase.local`;
    if (identity.email) {
      const byEmail = await this.client.from("users").select("*").ilike("email", identity.email).maybeSingle();
      if (byEmail.error) throw new Error(byEmail.error.message);
      if (byEmail.data) {
        const linked = await this.client.from("users").update({
          firebase_uid: identity.uid,
          name: identity.name || byEmail.data.name,
          profile_picture: identity.picture || byEmail.data.profile_picture,
        }).eq("id", byEmail.data.id).select("*").single();
        return unwrap<User>(linked);
      }
    }
    const inserted = await this.client.from("users").insert({
      firebase_uid: identity.uid,
      email,
      name: identity.name || email,
      profile_picture: identity.picture || null,
      role: identity.role === "admin" ? "admin" : "user",
    }).select("*").single();
    return unwrap<User>(inserted);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.client.from("users").select("*").eq("id", id).maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<User>(result.data) : undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.client.from("users").select("*").ilike("email", email).maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<User>(result.data) : undefined;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await this.client.from("users").select("*").eq("google_id", googleId).maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<User>(result.data) : undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await this.client.from("users").insert({
      firebase_uid: `legacy-${randomUUID()}`,
      ...toDatabase(user) as Record<string, unknown>,
    }).select("*").single();
    return unwrap<User>(result);
  }

  async updateUser(id: string, user: Partial<User>): Promise<User | undefined> {
    const result = await this.client.from("users").update(toDatabase(user))
      .eq("id", id).select("*").maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<User>(result.data) : undefined;
  }

  async getProducts(params?: {
    gender?: Gender; category?: ProductCategory; trending?: boolean; isNew?: boolean;
    onSale?: boolean; limit?: number; minPrice?: number; maxPrice?: number;
    sizes?: Size[]; minRating?: number; sortBy?: string;
  }): Promise<Product[]> {
    let query: any = this.client.from("products").select("*");
    if (params?.gender && params.gender !== "all") query = query.eq("gender", params.gender);
    if (params?.category) query = query.eq("category", params.category);
    if (params?.trending) query = query.eq("trending", true);
    if (params?.isNew) query = query.eq("is_new", true);
    if (params?.onSale) query = query.gt("discount", 0);
    if (params?.minPrice !== undefined) query = query.gte("price", params.minPrice);
    if (params?.maxPrice !== undefined) query = query.lte("price", params.maxPrice);
    if (params?.sizes?.length) query = query.overlaps("sizes", params.sizes);
    if (params?.minRating !== undefined) query = query.gte("rating", params.minRating);

    const sort = params?.sortBy;
    if (sort === "price-low") query = query.order("price", { ascending: true });
    else if (sort === "price-high") query = query.order("price", { ascending: false });
    else if (sort === "rating") query = query.order("rating", { ascending: false });
    else if (sort === "popularity") query = query.order("review_count", { ascending: false });
    else query = query.order("created_at", { ascending: false });
    if (params?.limit) query = query.limit(params.limit);

    const result = await query;
    const rows = unwrap<unknown[]>(result);
    return rows.map(row => fromDatabase<Product>(row));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const result = await this.client.from("products").select("*").eq("id", id).maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<Product>(result.data) : undefined;
  }

  async searchProducts(query: string): Promise<Product[]> {
    const safe = query.replace(/[,%()]/g, " ").trim();
    if (!safe) return [];
    const result = await this.client.from("products").select("*")
      .or(`name.ilike.%${safe}%,description.ilike.%${safe}%,category.ilike.%${safe}%`);
    return unwrap<unknown[]>(result).map(row => fromDatabase<Product>(row));
  }

  async getSimilarProducts(productId: number): Promise<Product[]> {
    const product = await this.getProduct(productId);
    if (!product) return [];
    const result = await this.client.from("products").select("*")
      .eq("gender", product.gender).neq("id", productId).limit(30);
    const products = unwrap<unknown[]>(result).map(row => fromDatabase<Product>(row));
    const tags = new Set(product.tags || []);
    return products.filter(candidate => candidate.category === product.category
      || candidate.tags?.some(tag => tags.has(tag))).slice(0, 4);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const result = await this.client.from("products").insert(toDatabase(product)).select("*").single();
    return unwrap<Product>(result);
  }

  async updateProduct(id: number, product: Partial<Product>): Promise<Product | undefined> {
    const result = await this.client.from("products").update(toDatabase(product))
      .eq("id", id).select("*").maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<Product>(result.data) : undefined;
  }

  async deleteProduct(id: number): Promise<boolean> {
    const result = await this.client.from("products").delete().eq("id", id).select("id");
    if (result.error) throw new Error(result.error.message);
    return Boolean(result.data?.length);
  }

  async getOrders(userId: string): Promise<Order[]> {
    const result = await this.client.from("orders").select("*").eq("user_id", userId)
      .order("created_at", { ascending: false });
    return unwrap<unknown[]>(result).map(row => fromDatabase<Order>(row));
  }

  async getAllOrders(): Promise<Order[]> {
    const result = await this.client.from("orders").select("*").order("created_at", { ascending: false });
    return unwrap<unknown[]>(result).map(row => fromDatabase<Order>(row));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const result = await this.client.from("orders").select("*").eq("id", id).maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<Order>(result.data) : undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const items = typeof order.items === "string" ? JSON.parse(order.items) : order.items;
    const result = await this.client.from("orders").insert({ ...toDatabase({ ...order, items }) as Record<string, unknown> })
      .select("*").single();
    const created = unwrap<Order>(result);
    const orderItems = Array.isArray(items) ? items as Array<{ product?: { id?: number } }> : [];
    await Promise.all(orderItems.filter(item => item.product?.id)
      .map(item => this.addToWardrobe({ userId: order.userId, productId: item.product!.id! })));
    return created;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const result = await this.client.from("orders").update({ status, updated_at: new Date().toISOString() })
      .eq("id", id).select("*").maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<Order>(result.data) : undefined;
  }

  async getWishlistItems(userId: string): Promise<Product[]> {
    const result = await this.client.from("wishlist").select("products(*)").eq("user_id", userId);
    return unwrap<Array<{ products: unknown }>>(result).map(row => fromDatabase<Product>(row.products));
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    const result = await this.client.from("wishlist").upsert(toDatabase(item), {
      onConflict: "user_id,product_id", ignoreDuplicates: true,
    }).select("*").single();
    if (result.error?.code === "PGRST116") {
      const existing = await this.client.from("wishlist").select("*")
        .match(toDatabase(item) as Record<string, unknown>).single();
      return unwrap<WishlistItem>(existing);
    }
    return unwrap<WishlistItem>(result);
  }

  async removeFromWishlist(userId: string, productId: number): Promise<boolean> {
    const result = await this.client.from("wishlist").delete()
      .eq("user_id", userId).eq("product_id", productId).select("id");
    if (result.error) throw new Error(result.error.message);
    return Boolean(result.data?.length);
  }

  async isInWishlist(userId: string, productId: number): Promise<boolean> {
    const result = await this.client.from("wishlist").select("id", { count: "exact", head: true })
      .eq("user_id", userId).eq("product_id", productId);
    if (result.error) throw new Error(result.error.message);
    return Boolean(result.count);
  }

  async getWardrobeItems(userId: string): Promise<Product[]> {
    const result = await this.client.from("wardrobe").select("products(*)").eq("user_id", userId);
    return unwrap<Array<{ products: unknown }>>(result).map(row => fromDatabase<Product>(row.products));
  }

  async addToWardrobe(item: InsertWardrobeItem): Promise<WardrobeItem> {
    const result = await this.client.from("wardrobe").upsert(toDatabase(item), {
      onConflict: "user_id,product_id", ignoreDuplicates: true,
    }).select("*").single();
    if (result.error?.code === "PGRST116") {
      const existing = await this.client.from("wardrobe").select("*")
        .match(toDatabase(item) as Record<string, unknown>).single();
      return unwrap<WardrobeItem>(existing);
    }
    return unwrap<WardrobeItem>(result);
  }

  async getUserAddresses(userId: string): Promise<Address[]> {
    const result = await this.client.from("addresses").select("*").eq("user_id", userId)
      .order("created_at", { ascending: false });
    return unwrap<unknown[]>(result).map(row => fromDatabase<Address>(row));
  }

  async createAddress(address: InsertAddress): Promise<Address> {
    const result = await this.client.from("addresses").insert(toDatabase(address)).select("*").single();
    return unwrap<Address>(result);
  }

  async updateAddress(id: number, address: Partial<Address>): Promise<Address | undefined> {
    const result = await this.client.from("addresses").update(toDatabase(address))
      .eq("id", id).select("*").maybeSingle();
    if (result.error) throw new Error(result.error.message);
    return result.data ? fromDatabase<Address>(result.data) : undefined;
  }

  async deleteAddress(id: number): Promise<boolean> {
    const result = await this.client.from("addresses").delete().eq("id", id).select("id");
    if (result.error) throw new Error(result.error.message);
    return Boolean(result.data?.length);
  }
}
