import { supabase } from "@/integrations/supabase/client";

const BUCKET = "media";

function rand(ext: string) {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
}

export async function uploadMedia(file: Blob, folder: "images" | "audio", ext?: string) {
  const guessed =
    ext ??
    (file.type.includes("png") ? "png" :
     file.type.includes("jpeg") || file.type.includes("jpg") ? "jpg" :
     file.type.includes("webp") ? "webp" :
     file.type.includes("svg") ? "svg" :
     file.type.includes("webm") ? "webm" :
     file.type.includes("mpeg") || file.type.includes("mp3") ? "mp3" :
     file.type.includes("wav") ? "wav" :
     file.type.includes("ogg") ? "ogg" :
     "bin");
  const path = `${folder}/${rand(guessed)}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
