// Auth Service
import type { CreateCouponData, CreateTenantData, CreateUserData, Credential, OrderStatus } from "../types/types";
import { api } from "./client";

export const AUTH_SERVICE = "/api/auth";
const CATALOG_SERVICE = "/api/catalog"
const ORDER_SERVICE = "/api/order"

// Auth service
export const login = (credentials: Credential) => api.post(`${AUTH_SERVICE}/auth/login`, credentials);
export const self = () => api.get(`${AUTH_SERVICE}/auth/self`);
export const logout = () => api.post(`${AUTH_SERVICE}/auth/logout`);
export const getUsers = (queryString: string) => api.get(`${AUTH_SERVICE}/users?${queryString}`);
export const getTenants = (queryString: string) => api.get(`${AUTH_SERVICE}/tenants?${queryString}`);
export const createUser = (user: CreateUserData) => api.post(`${AUTH_SERVICE}/users`, user);
export const createTenant = (tenant: CreateTenantData) => api.post(`${AUTH_SERVICE}/tenants`, tenant); 
export const updateUser = (user: CreateUserData, id: string) => api.patch(`${AUTH_SERVICE}/users/${id}`, user);

// Catalog Service
export const getCategories = () => api.get(`${CATALOG_SERVICE}/categories`)
export const getProducts = (queryParams:string) => api.get(`${CATALOG_SERVICE}/products?${queryParams}`)
export const createProduct = (product: FormData) => api.post(`${CATALOG_SERVICE}/products`, product, {
    headers: {
        "Content-Type": "multipart/form-data"
    }
})
export const getCategory = (id: string) => api.get(`${CATALOG_SERVICE}/categories/${id}`);
export const updateProduct = (product: FormData, id: string) => {
     return api.put(`${CATALOG_SERVICE}/products/${id}`, product,  {
    headers: {
        "Content-Type": "multipart/form-data"
    }
})
}

// Client UI on-demand cache invalidation (fire-and-forget).
// The storefront caches catalog data under the "catalog" tag; this webhook
// purges it so published/unpublished products show up instantly. When not
// configured, the storefront falls back to its 60s time-based revalidation.
export const revalidateClientUI = () => {
    const clientUIUrl = import.meta.env.VITE_CLIENT_UI_URL
    const secret = import.meta.env.VITE_REVALIDATE_SECRET
    if (!clientUIUrl || !secret) return
    fetch(`${clientUIUrl}/api/revalidate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-revalidate-secret": secret,
        },
        body: JSON.stringify({ tags: ["catalog"] }),
        keepalive: true,
    }).catch(() => {
        // Storefront unreachable — its 60s time-based revalidation covers it.
    })
}

// Order Service
export const getCoupons = (queryString: string) => api.get(`${ORDER_SERVICE}/coupons?${queryString}`);
export const createCoupon = (data: CreateCouponData) => api.post(`${ORDER_SERVICE}/coupons`, data);
export const getOrders = (queryString: string) => api.get(`${ORDER_SERVICE}/orders?${queryString}`);
export const getSingleOrder = (orderId: string, queryString: string) => api.get(`${ORDER_SERVICE}/orders/${orderId}?${queryString}`)
export const changeStatus = (orderId: string, data: { status: OrderStatus }) => api.patch(`${ORDER_SERVICE}/orders/change-status/${orderId}`,data);