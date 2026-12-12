import type { OrderRecord, UserProfile } from '../store/useShowroomStore';

/** Filter orders belonging to the signed-in user (admins see all orders in Admin Panel). */
export function filterOrdersForUser(
  orders: OrderRecord[],
  userProfile: UserProfile | null
): OrderRecord[] {
  if (!userProfile) return [];
  const userEmail = userProfile.email.trim().toLowerCase();
  return orders.filter((ord) => {
    if (userProfile.uid && ord.userId) {
      return ord.userId === userProfile.uid;
    }
    if (userEmail && ord.customerEmail) {
      return ord.customerEmail.trim().toLowerCase() === userEmail;
    }
    return true;
  });
}
