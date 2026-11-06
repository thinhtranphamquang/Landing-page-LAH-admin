import { createClient } from "@supabase/supabase-js";
import axios from "axios";
import { createAdminAuth } from "./authCore.js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;

const auth = createAdminAuth(supabase, async (token) => {
  const response = await axios.get(
    `${(import.meta.env.VITE_API_URL || "http://localhost:3001/api").replace(/\/$/, "")}/auth/me`,
    {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 9000,
    },
  );
  return response.data.user;
});
export const getAdminAccessToken = auth.accessToken;
export const verifyAdminSession = auth.verifySession;
export const signOutAdmin = auth.signOut;
export async function loginAdmin(credentials) {
  try {
    return { ok: true, user: await auth.signIn(credentials) };
  } catch (error) {
    return { ok: false, message: authErrorMessage(error) };
  }
}
export function authErrorMessage(error) {
  if (error?.response?.status === 403)
    return "Tài khoản này chưa được cấp quyền quản trị. Liên hệ người quản lý website để được hỗ trợ.";
  if (error?.response?.status === 401)
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (error?.code === "invalid_credentials")
    return "Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra và thử lại.";
  if (error?.code === "email_not_confirmed")
    return "Tài khoản chưa được xác nhận. Liên hệ người quản lý website.";
  if (error?.status === 429)
    return "Bạn đã thử đăng nhập nhiều lần. Vui lòng chờ một lúc rồi thử lại.";
  if (error?.isAxiosError)
    return "Chưa thể xác minh quyền quản trị. Kiểm tra kết nối và thử lại.";
  return "Chưa thể đăng nhập. Kiểm tra email, mật khẩu và kết nối; liên hệ người quản lý website nếu vẫn gặp lỗi.";
}
