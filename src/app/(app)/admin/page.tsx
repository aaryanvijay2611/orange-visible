// Admin root route redirecting to /admin/users.
import { redirect } from "next/navigation";

export default function AdminIndexPage() {
  redirect("/admin/users");
}
