import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Property, InsertProperty } from "@shared/schema";

type PropertyFilter = { type?: "buy" | "rent" | "both"; minPrice?: string; maxPrice?: string };

export function useProperties(filters?: PropertyFilter) {
  return useQuery({
    queryKey: [api.properties.list.path, filters],
    queryFn: async (): Promise<Property[]> => {
      const params = new URLSearchParams();
      if (filters?.type && filters.type !== "both") params.set("type", filters.type);
      if (filters?.minPrice) params.set("minPrice", filters.minPrice);
      if (filters?.maxPrice) params.set("maxPrice", filters.maxPrice);
      const suffix = params.toString();
      const res = await fetch(suffix ? `${api.properties.list.path}?${suffix}` : api.properties.list.path, { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to load properties (${res.status})`);
      let list = api.properties.list.responses[200].parse(await res.json());
      if (filters?.minPrice) list = list.filter(p => p.price != null && p.price >= Number(filters.minPrice));
      if (filters?.maxPrice) list = list.filter(p => p.price != null && p.price <= Number(filters.maxPrice));
      return list;
    },
  });
}

export function useProperty(id: string | number) {
  return useQuery({
    queryKey: [api.properties.get.path, id],
    queryFn: async (): Promise<Property | null> => {
      const res = await fetch(buildUrl(api.properties.get.path, { id }), { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Failed to load property (${res.status})`);
      return api.properties.get.responses[200].parse(await res.json());
    },
    enabled: Boolean(id),
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertProperty) => {
      const res = await fetch(api.properties.create.path, { method: api.properties.create.method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), credentials: "include" });
      if (!res.ok) throw new Error("Failed to create property");
      return api.properties.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.properties.list.path] }),
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertProperty> }) => {
      const res = await fetch(buildUrl(api.properties.update.path, { id }), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), credentials: "include" });
      if (!res.ok) throw new Error("Failed to update property");
      return api.properties.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.properties.list.path] }),
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(buildUrl(api.properties.delete.path, { id }), { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete property");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.properties.list.path] }),
  });
}
