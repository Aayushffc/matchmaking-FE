import { createSupabaseBrowserClient } from "./client";

export const MEMBER_PHOTOS_BUCKET = "member-photos";

export async function uploadMemberPhoto(
  memberId: string,
  file: File,
): Promise<{ path: string; signedUrl: string | null }> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    const objectUrl = URL.createObjectURL(file);
    return {
      path: `local/${memberId}/${Date.now()}-${file.name}`,
      signedUrl: objectUrl,
    };
  }

  const extension = file.name.split(".").pop() || "jpg";
  const storagePath = `${memberId}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(MEMBER_PHOTOS_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Photo upload failed: ${uploadError.message}`);
  }

  const { data: signedData } = await supabase.storage
    .from(MEMBER_PHOTOS_BUCKET)
    .createSignedUrl(storagePath, 60 * 60);

  return {
    path: storagePath,
    signedUrl: signedData?.signedUrl ?? null,
  };
}
