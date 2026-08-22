"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/useAdmin";
import { getSubAdminMe } from "@/services/api/module/subAdmin";

/**
 * Decode JWT token เพื่อดู role
 */
function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

const MENU_ITEMS = [
  { key: "home", label: "หน้าแรก", href: "/" },
  { key: "dashboard", label: "แดชบอร์ด", href: "/dashboard" },
  { key: "package", label: "แพ็คเกจ", href: "/package" },
];

export function Sidebar() {
  const { admin, isLoading, fetchAdmin, setAdmin, clearAdmin } = useAdmin();
  const [hasToken, setHasToken] = useState(null); // null = not determined yet
  const [imageError, setImageError] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check token after mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setHasToken(!!localStorage.getItem("token"));
    }
  }, []);

  useEffect(() => {
    if (hasToken) {
      // ตรวจสอบ role จาก token
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (token) {
        const decoded = decodeToken(token);
        const userRole = decoded?.role;

        // ถ้า role เป็น subadmin ให้เรียก getSubAdminMe() แทน fetchAdmin()
        if (userRole === "subadmin" || userRole === "subAdmin") {
          getSubAdminMe()
            .then((subAdminData) => {
              if (subAdminData?.data) {
                setAdmin(subAdminData.data);
              } else {
                setAdmin(subAdminData);
              }
            })
            .catch((error) => {
              console.error("Failed to fetch subadmin data:", error);
              clearAdmin();
            });
        } else {
          // ถ้าไม่ใช่ subadmin ให้เรียก fetchAdmin() ตามปกติ
          fetchAdmin();
        }
      } else {
        fetchAdmin();
      }
    } else {
      clearAdmin();
    }
  }, [hasToken, fetchAdmin, clearAdmin, setAdmin]);

  // Re-fetch when token changes (e.g., after login)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageChange = () => {
      const token = localStorage.getItem("token");
      setHasToken(!!token);
      if (token) {
        // ตรวจสอบ role จาก token
        const decoded = decodeToken(token);
        const userRole = decoded?.role;

        // ถ้า role เป็น subadmin ให้เรียก getSubAdminMe() แทน fetchAdmin()
        if (userRole === "subadmin" || userRole === "subAdmin") {
          getSubAdminMe()
            .then((subAdminData) => {
              if (subAdminData?.data) {
                setAdmin(subAdminData.data);
              } else {
                setAdmin(subAdminData);
              }
            })
            .catch((error) => {
              console.error("Failed to fetch subadmin data:", error);
              clearAdmin();
            });
        } else {
          // ถ้าไม่ใช่ subadmin ให้เรียก fetchAdmin() ตามปกติ
          fetchAdmin();
        }
      } else {
        clearAdmin();
      }
    };

    // Listen to both storage event (cross-tab) and custom events (same tab)
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("token-changed", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("token-changed", handleStorageChange);
    };
  }, [fetchAdmin, clearAdmin]);
  // Construct full image URL if it's a relative path
  const adminImage = admin?.image
    ? (admin.image.startsWith('http') || admin.image.startsWith('//')
      ? admin.image
      : `${process.env.NEXT_PUBLIC_API_URL || ''}${admin.image}`)
    : null;

  // ตรวจสอบว่า adminImage มีค่าและไม่ใช่ string ว่าง
  const hasValidImageUrl = adminImage && adminImage.trim() !== "";

  const handleImageError = () => {
    setImageError(true);
  };

  // Reset image error when adminImage changes
  React.useEffect(() => {
    if (hasValidImageUrl) {
      setImageError(false);
    }
  }, [hasValidImageUrl]);
  const displayName = admin?.fullname || admin?.email || "Admin";
  const displayRole = admin?.role || "Event Manager";
  const initial =
    displayName?.trim()?.charAt(0)?.toUpperCase() ||
    admin?.email?.trim()?.charAt(0)?.toUpperCase() ||
    "A";
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href) => {
    if (!mounted) return false; // Avoid hydration mismatch
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  const handleMobileLinkClick = (href) => {
    setIsMobileMenuOpen(false);
    router.push(href);
  };

  return (
    <>
      <TopBar>
        <ListContainer>
          {/* Mobile: Hamburger Menu + Logo - ซ้าย */}
          <MobileLeftGroup>
            <HamburgerButton
              type="button"
              aria-label={isMobileMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              <HamburgerLine
                as={motion.span}
                animate={
                  isMobileMenuOpen
                    ? { rotate: 45, y: 6 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.2 }}
              />
              <HamburgerLine
                as={motion.span}
                animate={
                  isMobileMenuOpen
                    ? { opacity: 0 }
                    : { opacity: 1 }
                }
                transition={{ duration: 0.2 }}
              />
              <HamburgerLine
                as={motion.span}
                animate={
                  isMobileMenuOpen
                    ? { rotate: -45, y: -6 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.2 }}
              />
            </HamburgerButton>

            <BrandLink href="/">
              <img src="/assets/img/Hive-logo.svg" alt="Hive Logo" />
            </BrandLink>
          </MobileLeftGroup>

          {/* Desktop: Logo - ซ้าย */}
          <DesktopLeftGroup>
            <BrandLink href="/">
              <img src="/assets/img/Hive-logo.svg" alt="Hive Logo" />
            </BrandLink>
          </DesktopLeftGroup>

          {/* Desktop: Navigation - กลาง */}
          <DesktopNavList>
            {MENU_ITEMS.map((item) => (
              <NavItem
                key={item.key}
                data-active={isActive(item.href) ? "true" : "false"}
                suppressHydrationWarning
              >
                <NavLink href={item.href} suppressHydrationWarning>
                  {item.label}
                </NavLink>
              </NavItem>
            ))}
            <NavItem
            >
              <NavLink href={"https://www.youtube.com/watch?v=OtNEQ6meElM&t=6s"} target="_blank" >
                วิธีใช้งาน
              </NavLink>
            </NavItem>
          </DesktopNavList>

          {/* Desktop: Login Button - ขวา */}
          <DesktopRightGroup>
            {!mounted ? (
              // Show placeholder during SSR to avoid hydration mismatch
              <LoginButton
                type="button"
                aria-label="Login"
                style={{ visibility: "hidden" }}
              >
                เข้าสู่ระบบ
              </LoginButton>
            ) : hasToken ? (
              <UserProfile onClick={() => router.push("/profile")}>
                <AvatarCircle>
                  {hasValidImageUrl && !imageError ? (
                    <AvatarImage
                      src={adminImage}
                      alt="Admin Image"
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <span>{initial}</span>
                  )}
                </AvatarCircle>
                <UserText>
                  <UserName>{displayName}</UserName>
                  {displayRole === "subadmin" && <UserRole>Exclusive Access</UserRole>}
                </UserText>
              </UserProfile>
            ) : (
              <LoginButtonGroup>
                <LoginButton
                  type="button"
                  aria-label="Login"
                  onClick={() => router.push("/login")}
                >
                  เข้าสู่ระบบ
                </LoginButton>
                /
                <LoginButton
                  type="button"
                  aria-label="Login"
                  onClick={() => router.push("/register")}
                >
                  สมัครสมาชิก
                </LoginButton>

              </LoginButtonGroup>
            )}
          </DesktopRightGroup>

          {/* Mobile: User Icon - ขวา */}
          <MobileRightGroup>
            {!mounted ? (
              // Show placeholder during SSR to avoid hydration mismatch
              <UserProfileIcon
                type="button"
                aria-label="Login"
                style={{ visibility: "hidden" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </UserProfileIcon>
            ) : hasToken ? (
              <UserProfileIcon
                type="button"
                aria-label="Profile"
                onClick={() => router.push("/profile")}
              >
                {hasValidImageUrl && !imageError ? (
                  <AvatarCircleSmall>
                    <AvatarImage
                      src={adminImage}
                      alt="Admin Image"
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                  </AvatarCircleSmall>
                ) : (
                  <AvatarCircleSmall>
                    <span>{initial}</span>
                  </AvatarCircleSmall>
                )}
              </UserProfileIcon>
            ) : (
              <UserProfileIcon
                type="button"
                aria-label="Login"
                onClick={() => router.push("/login")}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </UserProfileIcon>
            )}
          </MobileRightGroup>
        </ListContainer>
      </TopBar>

      {/* Mobile full-screen menu - อยู่นอก TopBar */}
      <AnimatePresence>
        {mounted && isMobileMenuOpen && (
          <MobileMenuOverlay
            as={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            <MobileMenuHeader>
              {/* X Icon + Logo - ซ้าย */}
              <MobileHeaderLeft>
                <CloseButton
                  type="button"
                  aria-label="ปิดเมนู"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <CloseLine />
                  <CloseLine />
                </CloseButton>
                <BrandLink href="/" onClick={() => setIsMobileMenuOpen(false)}>
                  <img src="/assets/img/Hive-logo.svg" alt="Hive Logo" />
                </BrandLink>
              </MobileHeaderLeft>

              {/* User Icon - ขวา */}
              <MobileHeaderRight>
                {!mounted ? (
                  <MobileHeaderUserIcon
                    type="button"
                    aria-label="Login"
                    style={{ visibility: "hidden" }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </MobileHeaderUserIcon>
                ) : hasToken ? (
                  <MobileHeaderUserIcon
                    type="button"
                    aria-label="Profile"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      router.push("/profile");
                    }}
                  >
                    {hasValidImageUrl && !imageError ? (
                      <AvatarCircleSmall>
                        <AvatarImage
                          src={adminImage}
                          alt="Admin Image"
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                      </AvatarCircleSmall>
                    ) : (
                      <AvatarCircleSmall>
                        <span>{initial}</span>
                      </AvatarCircleSmall>
                    )}
                  </MobileHeaderUserIcon>
                ) : (
                  <MobileHeaderUserIcon
                    type="button"
                    aria-label="Login"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      router.push("/login");
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </MobileHeaderUserIcon>
                )}
              </MobileHeaderRight>
            </MobileMenuHeader>

            <MobileMenuContent>
              <MobileNavList>
                {MENU_ITEMS.map((item) => (
                  <MobileNavItem key={item.key}>
                    <button
                      type="button"
                      onClick={() => handleMobileLinkClick(item.href)}
                    >
                      {item.label}
                    </button>
                  </MobileNavItem>
                ))}
              </MobileNavList>

              <MobileUserSection>
                {!mounted ? (
                  // Show placeholder during SSR to avoid hydration mismatch
                  <MobileIconButton
                    type="button"
                    aria-label="Login"
                    style={{ visibility: "hidden" }}
                  >
                    เข้าสู่ระบบ
                  </MobileIconButton>
                ) : hasToken ? (
                  <MobileUserProfile onClick={() => {
                    setIsMobileMenuOpen(false);
                    router.push("/profile");
                  }}>
                    <AvatarCircle>
                      {hasValidImageUrl && !imageError ? (
                        <AvatarImage
                          src={adminImage}
                          alt="Admin Image"
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </AvatarCircle>
                    <UserText>
                      <UserName>{displayName}</UserName>
                      {/* <UserRole>{displayRole}</UserRole> */}
                    </UserText>
                  </MobileUserProfile>
                ) : (
                  <MobileIconButton
                    type="button"
                    aria-label="Login"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      router.push("/login");
                    }}
                  >
                    เข้าสู่ระบบ
                  </MobileIconButton>
                )}
              </MobileUserSection>
            </MobileMenuContent>
          </MobileMenuOverlay>
        )}
      </AnimatePresence>
    </>
  );
}

const TopBar = styled.header`
  height: 56px;
  background: #007fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  position: relative;
  z-index: 100;
  @media (max-width: 1440px) {
    padding: 8px 20px;
  }
  @media (max-width: 420px) {
    padding:16px;
  }
`;

const ListContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1224px;
  margin: 0 auto;
  width: 100%;
  position: relative;
`;

const LeftGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
`;

const MobileLeftGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;

  @media (min-width: 769px) {
    display: none;
  }
`;

const DesktopLeftGroup = styled.div`
  display: none;

  @media (min-width: 769px) {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
`;

const BrandLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  height: 40px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    height: 36px;
  }

  img {
    height: 100%;
    width: auto;
    object-fit: contain;
    object-position: center;
  }
`;


const LoginButtonGroup = styled.div`
color: #ffffff;
font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
`;



const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 24px;

  @media (max-width: 768px) {
    display: none;
  }
`;

const DesktopNavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: none;
  align-items: center;
  gap: 24px;
  flex: 1;
  justify-content: center;

  @media (min-width: 769px) {
    display: flex;
  }
`;

const NavItem = styled.li`
  &[data-active="true"] > a {
    color: #ffffff;
    font-weight: 700;
  }
`;

const NavLink = styled(Link)`
  text-decoration: none;
  font-size: 1rem;
  color: #ffffff;
  padding: 4px 0;

  &:hover {
    color: #ededed;
  }
`;

const RightGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  z-index: 101;
`;

const DesktopRightGroup = styled.div`
  display: none;

  @media (min-width: 769px) {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
  }
`;

const MobileRightGroup = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  z-index: 101;

  @media (min-width: 769px) {
    display: none;
  }
`;

const MobileActions = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    margin-left: auto;
  }
`;

const HamburgerButton = styled(motion.button)`
width:40px;
  border: none;
  background: transparent;
  padding: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
  color: #ffffff;
`;

const HamburgerLine = styled.span`
  width: 24px;
  height: 2px;
  border-radius: 999px;
  background-color: #ffffff;
`;

const MobileMenuOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #007fff;
  color: #ffffff;
  z-index: 999;
  padding: 0;
  display: flex;
  flex-direction: column;
  height: fit-content;
  max-height: 100vh;
  overflow-y: auto;
 
  @media (min-width: 769px) {
    display: none;
  }
`;

const MobileMenuHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 16px;
  flex-shrink: 0;
`;

const MobileHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
`;

const MobileHeaderRight = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
`;

const MobileHeaderUserIcon = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }

  svg {
    width: 24px;
    height: 24px;
  }
`;

const CloseButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  position: relative;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  z-index: 2;
  color: #ffffff;
`;

const CloseLine = styled.span`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 20px;
  height: 2px;
  border-radius: 999px;
  background-color: #ffffff;
  transform-origin: center;

  &:first-child {
    transform: translate(-50%, -50%) rotate(45deg);
  }

  &:last-child {
    transform: translate(-50%, -50%) rotate(-45deg);
  }
`;

const MobileMenuContent = styled.div`
  flex: 0 1 auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 20px 32px;
  width: 100%;
  min-height: fit-content;
`;

const MobileNavList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  flex-shrink: 0;
`;

const MobileNavItem = styled.li`
  width: 100%;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  
  &:last-child {
    border-bottom: none;
  }
  
  button {
    background: transparent;
    border: none;
    padding: 12px 0;
    color: #ffffff;
    font-size: 1rem;
    text-align: left;
    width: 100%;
    cursor: pointer;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.8;
    }
  }
`;

const MobileUserSection = styled.div`
  margin-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 100%;
`;

const MobileUserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  width: 100%;
  padding: 8px;
  border-radius: 8px;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const MobileIconButton = styled.button`
  width: 100%;
  padding: 12px 20px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: transparent;
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.5);
  }
`;

const MobileCtaButton = styled.button`
  margin-top: 40px;
  width: 100%;
  border: none;
  border-radius: 999px;
  padding: 14px 20px;
  background: #8b5cf6;
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
`;

const IconButton = styled.div`
color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const LoginButton = styled.button`
  border: none;
  background: transparent;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  padding: 6px 0px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: #dddddd;
  }

`;

const UserProfileIcon = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }

  svg {
    width: 24px;
    height: 24px;
  }
`;

const AvatarCircleSmall = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid #ffffff;
`;

const NotificationWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const NotificationDot = styled.span`
  position: absolute;
  top: 1px;
  right: 1px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #ef4444;
  border: 2px solid #ffffff;
`;

const Divider = styled.div`
  width: 1px;
  height: 28px;
  background: #e5e7eb;
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
`;

const AvatarCircle = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f9fafb;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  flex-shrink: 0;
`;

const AvatarImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 999px;
  }
`;

const UserText = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.2;
`;

const UserName = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: #ffffff;
`;

const UserRole = styled.span`
  font-size: 11px;
  color: #ffffff;
`;

export default Sidebar;
