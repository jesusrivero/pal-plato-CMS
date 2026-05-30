// Frontend service wrapper — calls external backend repository.
import backend from "./backend";

export const fetchTenants = backend.fetchShops;
export const createTenant = backend.createShop;
export const createTenantUser = backend.createUserForShop;
export const fetchTenantOwners = backend.fetchShopOwners;
