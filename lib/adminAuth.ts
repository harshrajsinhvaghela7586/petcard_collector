const KEY = "petcard_admin_token";
export const adminToken = {
  get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } },
  set: (v: string) => { try { sessionStorage.setItem(KEY, v); } catch { /* ignore */ } },
  clear: () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } },
};
