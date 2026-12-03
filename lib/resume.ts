export const MAX_RESUME_SIZE = 5 * 1024 * 1024;

const resumeTypes = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

export type ResumeExtension = keyof typeof resumeTypes;

export function getResumeExtension(file: File): ResumeExtension | null {
  const extension = file.name.toLowerCase().split(".").at(-1);

  if (
    (extension !== "pdf" && extension !== "doc" && extension !== "docx") ||
    file.type !== resumeTypes[extension] ||
    file.size === 0 ||
    file.size > MAX_RESUME_SIZE
  ) {
    return null;
  }

  return extension;
}

export async function hasValidResumeSignature(
  file: File,
  extension: ResumeExtension,
): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());

  if (extension === "pdf") {
    return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  }

  if (extension === "doc") {
    return (
      bytes.length >= 8 &&
      [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every(
        (byte, index) => bytes[index] === byte,
      )
    );
  }

  return (
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  );
}
