import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.production" || ".env" });
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
}

const supabase = createClient(url, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const email = process.env.MANAGER_EMAIL;
const password = process.env.MANAGER_PASSWORD;
const displayName = process.env.MANAGER_DISPLAY_NAME;

async function main() {
  // Create or get user
  const { data: created, error: createErr } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: displayName },
    });

  if (
    createErr &&
    !String(createErr.message).toLowerCase().includes("already")
  ) {
    console.error(createErr);
    process.exit(1);
  }

  let userId = created?.user?.id;

  if (!userId) {
    const { data: list, error: listErr } =
      await supabase.auth.admin.listUsers();
    if (listErr) throw listErr;
    const found = list.users.find((u) => u.email === email);
    if (!found) throw new Error("User not found after create/list");
    userId = found.id;
  }

  const roleName = "manager";
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", roleName)
    .maybeSingle();

  if (roleError) throw roleError;

  let roleId = role?.id;
  if (!roleId) {
    const { data: createdRole, error: createRoleError } = await supabase
      .from("roles")
      .insert({
        name: roleName,
        description: "Manager role",
      })
      .select("id")
      .single();

    if (createRoleError) throw createRoleError;
    roleId = createdRole.id;
  }

  // Ensure profile row exists
  const { error: upsertErr } = await supabase.from("profiles").upsert(
    {
      id: userId,
      email,
      name: displayName,
    },
    { onConflict: "id" },
  );

  if (upsertErr) throw upsertErr;

  const { error: roleAssignError } = await supabase.from("user_roles").upsert(
    {
      user_id: userId,
      role_id: roleId,
    },
    { onConflict: "user_id,role_id" },
  );

  if (roleAssignError) throw roleAssignError;

  console.log("Manager ready:", email);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
