export type StaffRole = "RECEPTIONIST" | "NURSE" | "LAB_TECHNICIAN" | "PHARMACIST";
export type UserRole = "SUPER_ADMIN" | "ADMIN" | "DOCTOR" | "PATIENT" | StaffRole;

export const STAFF_ROLES: StaffRole[] = ["RECEPTIONIST", "NURSE", "LAB_TECHNICIAN", "PHARMACIST"];
export const isStaffRole = (role: string | null | undefined): role is StaffRole => STAFF_ROLES.includes(role as StaffRole);

/**
 * Hospital staff use the admin dashboard, but each role may open only its own pages
 * (the API enforces the same split). The dashboard home itself is open to all of them.
 */
export const STAFF_PAGES: Record<StaffRole, string[]> = {
    RECEPTIONIST: [
        "/admin/dashboard/appointments-management",
        "/admin/dashboard/payments-management",
        "/admin/dashboard/patients-management",
        "/admin/dashboard/waitlist",
        "/admin/dashboard/doctor-leave",
        "/admin/dashboard/bed-board",
        "/admin/dashboard/admissions",
    ],
    NURSE: ["/admin/dashboard/bed-board", "/admin/dashboard/admissions", "/admin/dashboard/patients-management"],
    LAB_TECHNICIAN: ["/admin/dashboard/diagnostics-management"],
    PHARMACIST: ["/admin/dashboard/medicine-orders", "/admin/dashboard/medicines"],
};

/** Whether a staff member may open this admin-dashboard page. */
export const staffCanOpen = (role: StaffRole, pathname: string) =>
    pathname === "/admin/dashboard" ||
    STAFF_PAGES[role].some((page) => pathname === page || pathname.startsWith(`${page}/`));

export const authRoutes = [ "/login", "/register", "/forgot-password", "/reset-password", "/verify-email" ];

export const isAuthRoute = (pathname : string) => {
    return authRoutes.some((router : string) => router === pathname);
}

export type RouteConfig = {
    exact : string[],
    pattern : RegExp[]
}

export const commonProtectedRoutes : RouteConfig = {
    exact : ["/my-profile", "/change-password"],
    pattern : []
}

export const doctorProtectedRoutes : RouteConfig = {
    pattern: [/^\/doctor\/dashboard/ ], // Matches any path that starts with /doctor/dashboard
    exact : []
}

export const adminProtectedRoutes : RouteConfig = {
    pattern: [/^\/admin\/dashboard/ ], // Matches any path that starts with /admin/dashboard
    exact : []
}

export const patientProtectedRoutes : RouteConfig = {
    pattern: [/^\/dashboard/ ], // Matches any path that starts with /dashboard
    exact : [ "/payment/success"]
};

export const isRouteMatches = (pathname : string, routes : RouteConfig) => {
    if(routes.exact.includes(pathname)) {
        return true;
    }
    return routes.pattern.some((pattern : RegExp) => pattern.test(pathname));
}

export const getRouteOwner = (pathname : string) : "SUPER_ADMIN" | "ADMIN" | "DOCTOR" | "PATIENT" | "COMMON" | null => {
    if(isRouteMatches(pathname, doctorProtectedRoutes)) {
        return "DOCTOR";
    }

    if(isRouteMatches(pathname, adminProtectedRoutes)) {
        return "ADMIN";
    }
    
    if(isRouteMatches(pathname, patientProtectedRoutes)) {
        return "PATIENT";
    }

    if(isRouteMatches(pathname, commonProtectedRoutes)) {
        return "COMMON";
    }

    return null; // public route
}

export const getDefaultDashboardRoute = (role : UserRole) => {
    if(role === "ADMIN" || role === "SUPER_ADMIN" || isStaffRole(role)) {
        return "/admin/dashboard";
    }
    if(role === "DOCTOR") {
        return "/doctor/dashboard";
    }
    if(role === "PATIENT") {
        return "/dashboard";
    }

    return "/";
}

/**
 * Only same-site relative paths are allowed ("/doctor/dashboard"), never "//evil.com",
 * "/\evil.com" or "https://evil.com" — otherwise ?redirect= becomes an open redirect.
 */
export const isSafeRelativePath = (path : string) =>
    path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");

export const isValidRedirectForRole = (redirectPath : string, role : UserRole) => {
    if(!isSafeRelativePath(redirectPath)){
        return false;
    }

    const unifySuperAdminAndAdminRole = role === "SUPER_ADMIN" ? "ADMIN" : role;

    role = unifySuperAdminAndAdminRole;

    const sanitizedRedirectPath = redirectPath.split("?")[0] || redirectPath;
    const routeOwner = getRouteOwner(sanitizedRedirectPath);

    if(routeOwner === null || routeOwner === "COMMON"){
        return true;
    }

    if(routeOwner === role){
        return true;
    }

    if(routeOwner === "ADMIN" && isStaffRole(role)){
        return staffCanOpen(role, sanitizedRedirectPath);
    }

    return false;
}