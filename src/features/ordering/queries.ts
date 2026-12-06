import { queryOptions } from '@tanstack/react-query';
import { getCart, getCustomer, getOrder } from './ordering.functions';
export const cartQuery = () => queryOptions({ queryKey: ['cart'], queryFn: () => getCart(), staleTime: 0 });
export const customerQuery = () => queryOptions({ queryKey: ['customer'], queryFn: () => getCustomer(), staleTime: 0 });
export const orderQuery = (id: string) => queryOptions({ queryKey: ['orders', id], queryFn: () => getOrder({ data: { id } }), staleTime: 0 });
