"use server";

import { revalidatePath } from "next/cache";
import {
  createInstitute,
  deleteInstitute,
  updateInstitute,
} from "@/actions/institute/admin";
import { isInstituteType } from "@/lib/institute-type";
import { assertCan } from "@/services/auth/permissions";
import { getSession } from "@/services/auth/session";
import type { InstituteType } from "@/types/institute";
import { validateText } from "@/validations/fields";

function parseInstituteFields(input: {
  name?: string;
  number?: string;
  location?: string;
  type?: string;
}):
  | {
      ok: true;
      data: {
        name: string;
        number: string;
        location: string;
        type: InstituteType;
      };
    }
  | { ok: false; error: string } {
  const nameError = validateText(input.name, "Institute name", 2, 80);
  const numberError = validateText(input.number, "Number", 1, 40);
  const locationError = validateText(input.location, "Location", 2, 120);
  const error = nameError ?? numberError ?? locationError;
  if (error) return { ok: false, error };

  const type = String(input.type ?? "").trim();
  if (!isInstituteType(type)) {
    return { ok: false, error: "Select an institute type." };
  }

  return {
    ok: true,
    data: {
      name: String(input.name).trim(),
      number: String(input.number).trim(),
      location: String(input.location).trim(),
      type,
    },
  };
}

export async function createInstituteAction(input: {
  name: string;
  number: string;
  location: string;
  type: string;
}): Promise<{ ok: true; referralCode: string } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };

  const parsed = parseInstituteFields(input);
  if (!parsed.ok) return parsed;

  try {
    const institute = await createInstitute(parsed.data);
    revalidatePath("/institute");
    return { ok: true, referralCode: institute.referralCode };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not create institute." };
  }
}

export async function updateInstituteAction(input: {
  id: string;
  name: string;
  number: string;
  location: string;
  type: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };

  const id = input.id?.trim();
  if (!id) return { ok: false, error: "Invalid institute id." };

  const parsed = parseInstituteFields(input);
  if (!parsed.ok) return parsed;

  try {
    await updateInstitute(id, parsed.data);
    revalidatePath("/institute");
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not update institute." };
  }
}

export async function deleteInstituteAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  const allowed = assertCan(session, "institute:delete");
  if (!allowed.ok) return allowed;

  const instituteId = id?.trim();
  if (!instituteId) return { ok: false, error: "Invalid institute id." };

  try {
    await deleteInstitute(instituteId);
    revalidatePath("/institute");
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not delete institute." };
  }
}
