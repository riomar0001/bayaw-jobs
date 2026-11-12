import type { User } from "@/api/types";
import { applicantService } from "@/api/services/applicant.service";
import { businessService } from "@/api/services/business.service";
import { authService } from "@/api/services/auth.service";

/**
 * Profile picture URL for the signed-in user. The access token carries no picture,
 * so it's derived from the user's ids. profile_picture_url wins when set: it is the
 * versioned URL stored right after an upload, which makes avatars refresh at once.
 * A user without a picture gets a 404 here and the avatar falls back to initials.
 */
export function getUserAvatarUrl(user: User | null | undefined): string | undefined {
  if (!user) return undefined;
  if (user.profile_picture_url) return user.profile_picture_url;
  if (user.applicant_profile_id) return applicantService.getProfilePictureUrl(user.applicant_profile_id);
  if (user.company_id) return businessService.getAdminProfilePictureUrl(user.id);
  if (user.role === "ADMIN") return authService.getProfilePictureUrl(user.id);
  return undefined;
}

/** Adds a version so browsers and avatars load the new image after an upload. */
export function withAvatarVersion(url: string): string {
  return `${url}${url.includes("?") ? "&" : "?"}v=${Date.now()}`;
}
