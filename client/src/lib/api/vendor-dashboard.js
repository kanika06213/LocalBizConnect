import { useMutation, useQuery } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";

export const getGetMyVendorUrl = () => "/api/vendors/me";

export const getMyVendor = async (options) =>
  customFetch(getGetMyVendorUrl(), {
    ...options,
    method: "GET",
  });

export const getGetMyVendorQueryKey = () => ["/api/vendors/me"];

export const getGetMyVendorQueryOptions = (options) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};
  const queryKey = queryOptions?.queryKey ?? getGetMyVendorQueryKey();
  const queryFn = ({ signal }) => getMyVendor({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions };
};

export function useGetMyVendor(options) {
  const queryOptions = getGetMyVendorQueryOptions(options);
  const query = useQuery(queryOptions);
  return { ...query, queryKey: queryOptions.queryKey };
}

export const upsertMyVendor = async (vendorBody, options) =>
  customFetch(getGetMyVendorUrl(), {
    ...options,
    method: "PUT",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(vendorBody),
  });

export const getUpsertMyVendorMutationOptions = (options) => {
  const mutationKey = ["upsertMyVendor"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn = (props) => {
    const { data } = props ?? {};
    return upsertMyVendor(data, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export const useUpsertMyVendor = (options) =>
  useMutation(getUpsertMyVendorMutationOptions(options));

export const getGetMyProductsUrl = () => "/api/products/mine";

export const getMyProducts = async (options) =>
  customFetch(getGetMyProductsUrl(), {
    ...options,
    method: "GET",
  });

export const getGetMyProductsQueryKey = () => ["/api/products/mine"];

export const getGetMyProductsQueryOptions = (options) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};
  const queryKey = queryOptions?.queryKey ?? getGetMyProductsQueryKey();
  const queryFn = ({ signal }) => getMyProducts({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions };
};

export function useGetMyProducts(options) {
  const queryOptions = getGetMyProductsQueryOptions(options);
  const query = useQuery(queryOptions);
  return { ...query, queryKey: queryOptions.queryKey };
}

export const createVendorProduct = async (productBody, options) =>
  customFetch("/api/products", {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(productBody),
  });

export const getCreateVendorProductMutationOptions = (options) => {
  const mutationKey = ["createVendorProduct"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn = (props) => {
    const { data } = props ?? {};
    return createVendorProduct(data, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export const useCreateVendorProduct = (options) =>
  useMutation(getCreateVendorProductMutationOptions(options));
