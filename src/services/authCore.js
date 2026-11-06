// Dependency injection keeps session/authorization behavior testable without secrets.
export function createAdminAuth(client, verifyAccess) {
  const requireClient = () => {
    if (!client) throw new Error("Admin sign-in is not configured. Contact the site administrator.");
    return client.auth;
  };
  async function accessToken() {
    const { data, error } = await requireClient().getSession();
    if (error) throw error;
    return data.session?.access_token ?? null;
  }
  async function verifySession() {
    const token = await accessToken();
    if (!token) return null;
    // The backend verifies the token with Supabase and checks server-managed role.
    return verifyAccess(token);
  }
  async function signOut() {
    const { error } = await requireClient().signOut({ scope: "local" });
    if (error) throw error;
  }
  async function signIn({ email, password }) {
    const { error } = await requireClient().signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    try {
      const user = await verifySession();
      if (!user) throw new Error("Unable to establish an admin session.");
      return user;
    } catch (error) {
      await signOut().catch(() => {});
      throw error;
    }
  }
  return { accessToken, verifySession, signIn, signOut };
}
