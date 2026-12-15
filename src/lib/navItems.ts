import { NavSection } from "@/types/dashboard.types";
import { getDefaultDashboardRoute, isStaffRole, StaffRole, UserRole } from "./auth/authUtils";


export const getCommonNavItems = (role : UserRole) : NavSection[] => {
    const defaultDashboard = getDefaultDashboardRoute(role);
    return [
        {
            // title : "Dashboard",
            items : [
                {
                    title : "Home",
                    href : "/",
                    icon : "Home"
                },
                {
                    title : "Dashboard",
                    href : defaultDashboard,
                    icon : "LayoutDashboard"

                },
                {
                    title: "My Profile",
                    href: `/my-profile`,
                    icon: "User",
                },
            ]
        },
        {
            title : "Settings",
            items : [
                {
                    title : "Change Password",
                    href : "/change-password",
                    icon : "Settings"
                }
            ]
        }
    ]
}


export const doctorNavItems : NavSection[] = [
    {
        title: "Patient Management",
        items : [
            {
                title : "Patient Queue",
                href : "/doctor/dashboard/patient-queue",
                icon : "ListOrdered"
            },
            {
                title : "Appointments",
                href : "/doctor/dashboard/appointments",
                icon : "Calendar"
            },
            {
                title: "Weekly Schedule",
                href: "/doctor/dashboard/my-schedules",
                icon: "Clock",
            },
            {
                title: "Prescriptions",
                href: "/doctor/dashboard/prescriptions",
                icon: "FileText",
            },
            {
                title: "My Reviews",
                href: "/doctor/dashboard/my-reviews",
                icon: "Star",
            },
            {
                title: "My Inpatients",
                href: "/doctor/dashboard/inpatients",
                icon: "BedDouble",
            },
            {
                title: "Leave & Days Off",
                href: "/doctor/dashboard/leave",
                icon: "CalendarOff",
            },
        ]
    }
]

export const adminNavItems: NavSection[] = [
    {
        title: "Insights",
        items: [
            {
                title: "Reports",
                href: "/admin/dashboard/reports",
                icon: "BarChart3",
            },
        ],
    },
    {
        title: "User Management",
        items: [
            {
                title: "Admins",
                href: "/admin/dashboard/admins-management",
                icon: "Shield",
            },
            {
                title: "Doctors",
                href: "/admin/dashboard/doctors-management",
                icon: "Stethoscope",
            },
            {
                title: "Patients",
                href: "/admin/dashboard/patients-management",
                icon: "Users",
            },
        ],
    },
    {
        title: "Hospital Management",
        items: [
            {
                title: "Appointments",
                href: "/admin/dashboard/appointments-management",
                icon: "Calendar",
            },
            {
                title: "Waitlist",
                href: "/admin/dashboard/waitlist",
                icon: "ListOrdered",
            },
            {
                title: "Doctor Leave",
                href: "/admin/dashboard/doctor-leave",
                icon: "CalendarOff",
            },
            {
                title: "Office Hours",
                href: "/admin/dashboard/schedules-management",
                icon: "Clock",
            },
            {
                title: "Specialties",
                href: "/admin/dashboard/specialties-management",
                icon: "Hospital",
            },
            {
                title: "Doctor Schedules",
                href: "/admin/dashboard/doctor-schedules-management",
                icon: "CalendarClock",
            },
            {
                title: "Doctor Specialties",
                href: "/admin/dashboard/doctor-specialties-management",
                icon: "Stethoscope",
            },
            {
                title: "Payments",
                href: "/admin/dashboard/payments-management",
                icon: "CreditCard",
            },
            {
                title: "Prescriptions",
                href: "/admin/dashboard/prescriptions-management",
                icon: "FileText",
            },
            {
                title: "Diagnostic Tests",
                href: "/admin/dashboard/diagnostics-management",
                icon: "FlaskConical",
            },
            {
                title: "Reviews",
                href: "/admin/dashboard/reviews-management",
                icon: "Star",
            },
        ],
    },
    {
        title: "Wards",
        items: [
            {
                title: "Bed Board",
                href: "/admin/dashboard/bed-board",
                icon: "BedDouble",
            },
            {
                title: "Admissions",
                href: "/admin/dashboard/admissions",
                icon: "ClipboardList",
            },
        ],
    },
    {
        title: "Services",
        items: [
            {
                title: "Health Plans",
                href: "/admin/dashboard/health-plans",
                icon: "HeartHandshake",
            },
            {
                title: "Plan Requests",
                href: "/admin/dashboard/health-plan-requests",
                icon: "ClipboardCheck",
            },
            {
                title: "Medicines",
                href: "/admin/dashboard/medicines",
                icon: "Pill",
            },
            {
                title: "Medicine Orders",
                href: "/admin/dashboard/medicine-orders",
                icon: "Package",
            },
            {
                title: "NGO Requests",
                href: "/admin/dashboard/ngo-requests",
                icon: "HandHeart",
            },
        ],
    },
];

/** Only the super admin sees these. */
export const superAdminNavItems: NavSection[] = [
    {
        title: "Security",
        items: [
            {
                title: "Audit Log",
                href: "/admin/dashboard/audit-log",
                icon: "ScrollText",
            },
        ],
    },
];

export const patientNavItems: NavSection[] = [
    {
        title: "Appointments",
        items: [
            {
                title: "My Appointments",
                href: "/dashboard/my-appointments",
                icon: "Calendar",
            },
            {
                title: "Book Appointment",
                href: "/dashboard/book-appointments",
                icon: "ClipboardList",
            },
            {
                title: "Waitlist",
                href: "/dashboard/waitlist",
                icon: "ListOrdered",
            },
            {
                title: "Family Members",
                href: "/dashboard/family",
                icon: "Users",
            },
        ],
    },
    {
        title: "Medical Records",
        items: [
            {
                title: "My Prescriptions",
                href: "/dashboard/my-prescriptions",
                icon: "FileText",
            },
            {
                title: "Diagnostic Tests",
                href: "/dashboard/diagnostics",
                icon: "FlaskConical",
            },
            {
                title: "Health Records",
                href: "/dashboard/health-records",
                icon: "Activity",
            },
            {
                title: "Hospital Stays",
                href: "/dashboard/my-admissions",
                icon: "BedDouble",
            },
            {
                title: "My Reviews",
                href: "/dashboard/my-reviews",
                icon: "Star",
            },
        ],
    },
    {
        title: "Services",
        items: [
            {
                title: "Health Plans",
                href: "/dashboard/health-plans",
                icon: "HeartHandshake",
            },
            {
                title: "Order Medicine",
                href: "/dashboard/order-medicine",
                icon: "Pill",
            },
            {
                title: "Medicine Orders",
                href: "/dashboard/medicine-orders",
                icon: "Package",
            },
        ],
    },
];

/** Each staff role's sidebar: only the pages that role can open (see STAFF_PAGES). */
export const staffNavItems: Record<StaffRole, NavSection[]> = {
    RECEPTIONIST: [
        {
            title: "Front Desk",
            items: [
                { title: "Appointments", href: "/admin/dashboard/appointments-management", icon: "Calendar" },
                { title: "Waitlist", href: "/admin/dashboard/waitlist", icon: "ListOrdered" },
                { title: "Payments", href: "/admin/dashboard/payments-management", icon: "CreditCard" },
                { title: "Patients", href: "/admin/dashboard/patients-management", icon: "Users" },
                { title: "Doctor Leave", href: "/admin/dashboard/doctor-leave", icon: "CalendarOff" },
            ],
        },
        {
            title: "Wards",
            items: [
                { title: "Bed Board", href: "/admin/dashboard/bed-board", icon: "BedDouble" },
                { title: "Admissions", href: "/admin/dashboard/admissions", icon: "ClipboardList" },
            ],
        },
    ],
    NURSE: [
        {
            title: "Wards",
            items: [
                { title: "Bed Board", href: "/admin/dashboard/bed-board", icon: "BedDouble" },
                { title: "Admissions", href: "/admin/dashboard/admissions", icon: "ClipboardList" },
                { title: "Patients", href: "/admin/dashboard/patients-management", icon: "Users" },
            ],
        },
    ],
    LAB_TECHNICIAN: [
        {
            title: "Lab",
            items: [{ title: "Diagnostic Tests", href: "/admin/dashboard/diagnostics-management", icon: "FlaskConical" }],
        },
    ],
    PHARMACIST: [
        {
            title: "Pharmacy",
            items: [
                { title: "Medicine Orders", href: "/admin/dashboard/medicine-orders", icon: "Package" },
                { title: "Medicines", href: "/admin/dashboard/medicines", icon: "Pill" },
            ],
        },
    ],
};

export const getNavItemsByRole = (role : UserRole) : NavSection[] => {
    const commonNavItems = getCommonNavItems(role);

    switch (role) {
        case "SUPER_ADMIN":
            return [...commonNavItems, ...adminNavItems, ...superAdminNavItems];

        case "ADMIN":
            return [...commonNavItems, ...adminNavItems];

        case "DOCTOR":
            return [...commonNavItems, ...doctorNavItems];

        case "PATIENT":
            return [...commonNavItems, ...patientNavItems]

        default:
            return isStaffRole(role) ? [...commonNavItems, ...staffNavItems[role]] : commonNavItems
    }


}