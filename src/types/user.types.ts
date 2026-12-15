import { UserRole } from "@/lib/auth/authUtils";

export interface UserInfo {
    id : string;
    name : string,
    email : string,
    role : UserRole
    /** Profile photo URL (Cloudinary), if the user has one. */
    image ?: string | null
}