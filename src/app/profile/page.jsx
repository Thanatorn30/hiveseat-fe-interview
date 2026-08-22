"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useFormik } from "formik";
import GeneralTabContent from "@/components/profile/GeneralTabContent";
import BillingTabContent from "@/components/profile/BillingTabContent";
import TeamTabContent from "@/components/profile/TeamTabContent";
import CustomerList from "@/components/profile/CustomerList";
import PackageController from "@/components/profile/PackageController";
import UserGrowthStat from "@/components/profile/UserGrowthStat";
import WhitelistController from "@/components/profile/WhitelistController";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/useAdmin";
import { updateAdmin, getAllAdmin, getSubAdmins } from "@/services/api/module/admin";
import { getAllSubAdmins, getSubAdminMe } from "@/services/api/module/subAdmin";
import { getPackages } from "@/services/api/module/packages";
import { getWhitelists } from "@/services/api/module/whitelist";
import { getQoutaSlots } from "@/services/api/module/qoutaSlot";
import { usePaymentHistories } from "@/hooks/usePaymentHistories";
import AlertComponent from "@/components/AlertComponent";
import LoadingState from "@/components/LoadingState";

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


const BASE_TABS = [
  { key: "general", label: "ข้อมูลส่วนตัว" },
  { key: "billing", label: "การชำระเงิน & แพ็คเกจ" },
  { key: "team", label: "จัดการ Reseller" },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(true);
  const [isOpenButton, setIsOpenButton] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [packages, setPackages] = useState([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState(false);
  const [whitelists, setWhitelists] = useState([]);
  const [isLoadingWhitelists, setIsLoadingWhitelists] = useState(false);
  const [isSubAdmin, setIsSubAdmin] = useState(false);
  const [subAdmins, setSubAdmins] = useState([]);
  const [isLoadingSubAdmins, setIsLoadingSubAdmins] = useState(false);
  const [quotaSlots, setQuotaSlots] = useState([]);
  const [isLoadingQuotaSlots, setIsLoadingQuotaSlots] = useState(false);

  const [infoModal, setInfoModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onConfirm: null,
  });

  const [logoutModal, setLogoutModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "confirm",
  });

  const router = useRouter();
  const { admin, fetchAdmin, setAdmin } = useAdmin();
  const {
    paymentHistories,
    isLoading: isLoadingPaymentHistories,
    error: paymentHistoriesError,
    fetchPaymentHistories,
  } = usePaymentHistories();

  const handleDisableButton = () => {
    const errors = Object.keys(formik.errors).length;
    if (formik.dirty) {
      if (errors > 0) {
        setIsOpenButton(false);
      } else {
        setIsOpenButton(true);
      }

    } else {
      setIsOpenButton(false);
    }
  }



  useEffect(() => {
    // ตรวจสอบ role จาก token
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      const decoded = decodeToken(token);
      const userRole = decoded?.role;

      setIsSubAdmin(userRole === "subadmin" || userRole === "subAdmin");
      // ถ้า role เป็น subadmin ให้เรียก getSubAdminMe() แทน fetchAdmin()
      if (userRole === "subadmin" || userRole === "subAdmin") {
        getSubAdminMe()
          .then((subAdminData) => {
            if (subAdminData?.data) {
              setAdmin(subAdminData.data);
            } else {
              setAdmin(subAdminData);
            }
            setIsLoading(false);
          })
          .catch((error) => {
            console.error("Failed to fetch subadmin data:", error);
            setIsLoading(false);
          });
      } else {
        // ถ้าไม่ใช่ subadmin ให้เรียก fetchAdmin() ตามปกติ
        fetchAdmin();
        setIsLoading(false);

      }
    } else {
      setIsLoading(false);
    }
  }, [fetchAdmin, setAdmin]);



  // Fetch customers when role is ownerhiveseat
  useEffect(() => {
    const fetchCustomers = async () => {
      if (admin?.role === "ownerhiveseat") {
        setIsLoadingCustomers(true);
        try {
          const response = await getAllAdmin();
          const responseSubAdmins = await getAllSubAdmins();
          // Handle response structure (could be { data: [...] } or just [...])
          let customersData = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];
          const subAdminsData = Array.isArray(responseSubAdmins?.data)
            ? responseSubAdmins.data
            : Array.isArray(responseSubAdmins)
              ? responseSubAdmins
              : [];
          const mergedData = [...customersData, ...subAdminsData];
          // Sort by updatedAt (newest first)
          const sortedData = mergedData.sort((a, b) => {
            const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
            const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
            return dateB - dateA; // Descending order (newest first)
          });
          setCustomers(sortedData);
        } catch (error) {
          console.error("Error fetching customers:", error);
          setCustomers([]);
        } finally {
          setIsLoadingCustomers(false);
        }
      } else {
        setCustomers([]);
      }
    };

    if (admin) {
      fetchCustomers();
    }
  }, [admin]);

  // Fetch packages when role is ownerhiveseat
  useEffect(() => {
    const fetchPackages = async () => {
      if (admin?.role === "ownerhiveseat") {
        setIsLoadingPackages(true);
        try {
          const response = await getPackages();
          // Handle response structure (could be { data: [...] } or just [...])
          let packagesData = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];

          setPackages(packagesData);
        } catch (error) {
          console.error("Error fetching packages:", error);
          setPackages([]);
        } finally {
          setIsLoadingPackages(false);
        }
      } else {
        setPackages([]);
      }
    };

    if (admin) {
      fetchPackages();
    }
  }, [admin]);

  // Fetch payment histories when admin is available
  useEffect(() => {
    if (admin?.id) {
      fetchPaymentHistories({ adminId: admin.id });
    }
  }, [admin?.id, fetchPaymentHistories]);

  // Fetch whitelists when role is ownerhiveseat
  useEffect(() => {
    const fetchWhitelistData = async () => {
      if (admin?.role === "ownerhiveseat") {
        setIsLoadingWhitelists(true);
        try {
          const response = await getWhitelists();
          const whitelistData = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];
          setWhitelists(whitelistData);
        } catch (error) {
          console.error("Error fetching whitelists:", error);
          setWhitelists([]);
        } finally {
          setIsLoadingWhitelists(false);
        }
      } else {
        setWhitelists([]);
      }
    };

    if (admin) {
      fetchWhitelistData();
    }
  }, [admin]);

  // Fetch quota slots for team invite
  useEffect(() => {
    const fetchQuotaSlots = async () => {
      if (!admin?.id || isSubAdmin) {
        setQuotaSlots([]);
        return;
      }

      setIsLoadingQuotaSlots(true);
      try {
        const response = await getQoutaSlots();
        const slots = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.result)
              ? response.result
              : [];
        setQuotaSlots(slots);
      } catch (error) {
        console.error("Error fetching quota slots:", error);
        setQuotaSlots([]);
      } finally {
        setIsLoadingQuotaSlots(false);
      }
    };

    fetchQuotaSlots();
  }, [admin?.id, isSubAdmin]);

  const handleUpdateAdminProfile = async (values) => {
    try {
      const result = await updateAdmin(admin?.id, values);
      if (result.message === "success") {
        setInfoModal({
          open: true,
          title: "อัปเดตสำเร็จ",
          description: "แก้ไขข้อมูลแขกเรียบร้อยแล้ว",
          type: "success",
          onConfirm: null,
        });
      } else {
        setInfoModal({
          open: true,
          title: "อัปเดตล้มเหลว",
          description: "แก้ไขข้อมูลแขกไม่สำเร็จ",
          type: "error",
          onConfirm: null,
        });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setInfoModal({
        open: true,
        title: "อัปเดตล้มเหลว",
        description: error.message,
        type: "error",
        onConfirm: null,
      });
    }
  };

  const handleRefreshSubAdmins = async () => {
    if (!isSubAdmin && admin?.id) {
      setIsLoadingSubAdmins(true);
      try {
        const response = await getSubAdmins();
        await fetchAdmin();
        let subAdminsData = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];
        setSubAdmins(subAdminsData);
      } catch (error) {
        console.error("Error fetching sub-admins:", error);
      } finally {
        setIsLoadingSubAdmins(false);
      }
    }
  };

  // Initialize formik with admin data
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      fullname: admin?.fullname || "",
      email: admin?.email || "",
      phoneNumber: admin?.phoneNumber || "",
      companyName: admin?.companyName || "",
    },
    validate: (values) => {
      const errors = {};

      if (values.phoneNumber) {
        // ตรวจสอบว่าเป็นตัวเลขเท่านั้น
        if (!/^\d+$/.test(values.phoneNumber)) {
          errors.phoneNumber = "เบอร์โทรศัพท์ต้องเป็นตัวเลขเท่านั้น";
        }
        // ตรวจสอบความยาว 8-10 ตัว
        else if (
          values.phoneNumber.length < 8 ||
          values.phoneNumber.length > 10
        ) {
          errors.phoneNumber = "เบอร์โทรศัพท์ต้องมีความยาว 8-10 ตัว";
        }
      }

      return errors;
    },
    onSubmit: async (values) => {
      const payload = {
        phoneNumber: values.phoneNumber,
      };
      try {
        await handleUpdateAdminProfile(payload);
      } catch (error) {
        setInfoModal({
          open: true,
          title: "อัปเดตล้มเหลว",
          description: error.message,
          type: "error",
          onConfirm: null,
        });
      }
    },
  });

  useEffect(() => {
    handleDisableButton();
  }, [formik.dirty, formik.errors]);

  const refreshWhitelists = async () => {
    if (admin?.role !== "ownerhiveseat") return;

    setIsLoadingWhitelists(true);
    try {
      const response = await getWhitelists();
      const whitelistData = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
      setWhitelists(whitelistData);
    } catch (error) {
      console.error("Error refreshing whitelists:", error);
      setWhitelists([]);
    } finally {
      setIsLoadingWhitelists(false);
    }
  };

  // Filter tabs based on role
  const isOwnerHiveseat = admin?.role === "ownerhiveseat";
  const canShowTeamTab = !isSubAdmin && admin?.isBigpackage !== false && admin?.isBigPackage !== false;
  const TABS = [
    ...(isSubAdmin
      ? BASE_TABS.filter(tab => tab.key === "general") // subadmin เห็นแค่ general
      : BASE_TABS.filter(tab => tab.key !== "team" || canShowTeamTab)), // admin เห็น general, billing, team (ตาม package)
    ...(isOwnerHiveseat
      ? [
        { key: "customers", label: "ลูกค้าทั้งหมด" },
        { key: "package", label: "จัดการแพ็คเกจ" },
        { key: "whitelist", label: "Whitelist" },
        { key: "userGrowth", label: "สถิติการเติบโตของผู้ใช้" },
      ]
      : []),
  ];

  // Reset activeTab if it's owner-only tab but user doesn't have permission
  // หรือถ้าเป็น subadmin และ activeTab เป็น billing หรือ team
  useEffect(() => {
    if (
      (activeTab === "customers" ||
        activeTab === "package" ||
        activeTab === "whitelist" ||
        activeTab === "userGrowth") &&
      !isOwnerHiveseat
    ) {
      setActiveTab("general");
    }
    if (isSubAdmin && (activeTab === "billing" || activeTab === "team")) {
      setActiveTab("general");
    }
    if (!canShowTeamTab && activeTab === "team") {
      setActiveTab("general");
    }
  }, [activeTab, isOwnerHiveseat, isSubAdmin, canShowTeamTab]);

  // Fetch sub-admins when admin is available and not subadmin
  useEffect(() => {
    if (!isSubAdmin && admin?.id) {
      setIsLoadingSubAdmins(true);
      const fetchSubAdmins = async () => {
        try {
          const response = await getSubAdmins();
          let subAdminsData = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];
          setSubAdmins(subAdminsData);
        } catch (error) {
          console.error("Error fetching sub-admins:", error);
          setSubAdmins([]);
        } finally {
          setIsLoadingSubAdmins(false);
        }
      };
      fetchSubAdmins();
    } else {
      setSubAdmins([]);
    }
  }, [admin?.id, isSubAdmin]);

  // ตรวจสอบว่า data พร้อมหรือยัง
  const isDataReady = !isLoading && admin !== null;

  // ถ้ายัง loading หรือ admin ยังไม่มี ให้แสดง loading state
  if (!isDataReady) {
    return (
      <PageRoot>
        <LoadingState
          message="กำลังโหลดข้อมูล..."
          fullscreen={false}
          size="lg"
        />
      </PageRoot>
    );
  }

  const isAllowInviteTeam = admin?.isBigPackage === true;
  return (
    <PageRoot>
      <HeaderBlock>
        <TitleContainer>
          <Title>ตั้งค่าบัญชี</Title>
          <Subtitle>จัดการข้อมูลส่วนตัว, การชำระเงิน</Subtitle>
        </TitleContainer>
      </HeaderBlock>

      <ContentRow>
        <NavColumn>
          {TABS.map((tab) => (
            <NavItem
              key={tab.key}
              data-active={tab.key === activeTab ? "true" : "false"}
              onClick={() => setActiveTab(tab.key)}
              className="border-radius-none"
            >
              {tab.label}
            </NavItem>
          ))}
        </NavColumn>

        <MainColumn>
          {activeTab === "general" && (
            <GeneralTabContent
              admin={admin}
              isLoading={isLoading}
              formik={formik}
              isOpenButton={isOpenButton}
              onLogoutClick={() => {
                setLogoutModal({
                  open: true,
                  title: "ยืนยันการออกจากระบบ",
                  description: "คุณต้องการออกจากระบบหรือไม่?",
                  type: "confirm",
                });
              }}
            />
          )}

          {activeTab === "billing" && !isSubAdmin && (
            <BillingTabContent
              paymentHistories={paymentHistories}
              isLoading={isLoadingPaymentHistories}
              error={paymentHistoriesError}
            />
          )}
          {activeTab === "team" && canShowTeamTab && (
            <TeamTabContent
              admin={admin}
              subAdmins={subAdmins}
              isLoading={isLoadingSubAdmins}
              onRefresh={handleRefreshSubAdmins}
              packageName={admin?.adminPurchases?.[0]?.package?.name || ""}
              isAllowInviteTeam={isAllowInviteTeam}
              quotaSlots={quotaSlots}
              isLoadingQuotaSlots={isLoadingQuotaSlots}
            />
          )}

          {activeTab === "customers" && admin?.role === "ownerhiveseat" && (
            <CustomerList
              customers={customers}
              isLoading={isLoadingCustomers}
              onDelete={async (customerId) => {
                // TODO: Implement delete customer API call
                // After delete, refetch customers
                try {
                  const response = await getAllAdmin();
                  let customersData = Array.isArray(response?.data)
                    ? response.data
                    : Array.isArray(response)
                      ? response
                      : [];

                  // Sort by updatedAt (newest first)
                  customersData = customersData.sort((a, b) => {
                    const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
                    const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
                    return dateB - dateA; // Descending order (newest first)
                  });

                  setCustomers(customersData);
                } catch (error) {
                  console.error("Error fetching customers after delete:", error);
                }
              }}
            />
          )}
          {activeTab === "package" && admin?.role === "ownerhiveseat" && (
            <PackageController
              packages={packages}
              isLoading={isLoadingPackages}
              onDelete={async () => {
                // Refetch packages after deletion
                if (admin?.role === "ownerhiveseat") {
                  setIsLoadingPackages(true);
                  try {
                    const response = await getPackages();
                    let packagesData = Array.isArray(response?.data)
                      ? response.data
                      : Array.isArray(response)
                        ? response
                        : [];
                    setPackages(packagesData);
                  } catch (error) {
                    console.error("Error fetching packages after delete:", error);
                    setPackages([]);
                  } finally {
                    setIsLoadingPackages(false);
                  }
                }
              }}
              onEdit={async () => {
                // Refetch packages after edit
                if (admin?.role === "ownerhiveseat") {
                  setIsLoadingPackages(true);
                  try {
                    const response = await getPackages();
                    let packagesData = Array.isArray(response?.data)
                      ? response.data
                      : Array.isArray(response)
                        ? response
                        : [];
                    setPackages(packagesData);
                  } catch (error) {
                    console.error("Error fetching packages after edit:", error);
                    setPackages([]);
                  } finally {
                    setIsLoadingPackages(false);
                  }
                }
              }}
            />
          )}
          {activeTab === "userGrowth" && admin?.role === "ownerhiveseat" && (
            <UserGrowthStat
              customers={customers}
              isLoading={isLoadingCustomers}
            />
          )}
          {activeTab === "whitelist" && admin?.role === "ownerhiveseat" && (
            <WhitelistController
              whitelists={whitelists}
              packages={packages}
              isLoading={isLoadingWhitelists || isLoadingPackages}
              onChanged={refreshWhitelists}
            />
          )}
        </MainColumn>
      </ContentRow>
      <AlertComponent
        open={infoModal.open}
        onClose={() => setInfoModal({ open: false })}
        onConfirm={() => {
          setInfoModal({ open: false });
        }}
        title={infoModal.title}
        description={infoModal.description}
        type={infoModal.type}
      />
      <AlertComponent
        open={logoutModal.open}
        onClose={() => setLogoutModal({ open: false })}
        onConfirm={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("admin");
          router.push("/login");
        }}
        title={logoutModal.title}
        description={logoutModal.description}
        type={logoutModal.type}
        confirmButtonLabel="ออกจากระบบ"

        cancelButtonLabel="ยกเลิก"
      />
    </PageRoot>
  );
}

const PageRoot = styled.div`
  padding: 40px 0px 0px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: #ffffff;
  min-height: 100vh;
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
`;


const TitleContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const HeaderBlock = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h2`
margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const Subtitle = styled.p`
    margin: 0;
  font-size: 1rem;
  color: #4a4a4a;
`;

const ContentRow = styled.div`
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 20px;

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const NavColumn = styled.nav`
  overflow: hidden;
  height: fit-content;
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #007fff;
  display: flex;
  flex-direction: column;
`;

const NavItem = styled.div`
  padding: 10px 16px;
  border: none;
  background: transparent;
  text-align: left;
  font-size: 1rem;
  color: #4a4a4a;
  cursor: pointer;

  &[data-active="true"] {
    background: #007fff;
    color: #ffffff;
    font-weight: 500;
  }
`;

const MainColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;
