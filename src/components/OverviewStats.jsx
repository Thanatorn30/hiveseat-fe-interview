import styled from "styled-components";

const statItems = [
  {
    id: "active-events",
    label: "Active Events",
    value: "0/1",
    subLabel: "",
    icon: "📅",
    iconBg: "#E8F0FF",
    iconColor: "#1D4ED8",
  },
  {
    id: "total-guests",
    label: "Total Guests",
    value: "0 / 50",
    subLabel: "",
    icon: "👥",
    iconBg: "#F1E8FF",
    iconColor: "#7C3AED",
  },
  {
    id: "plan-usage",
    label: "Plan Usage",
    value: "Free Plan",
    subLabel: "2/5 Events Created",
    icon: "📈",
    iconBg: "#E0F2FF",
    iconColor: "#0EA5E9",
    actionLabel: "Upgrade",
    actionHref: "/billing",
  },
  // {
  //   id: "check-ins",
  //   label: "Check-ins",
  //   value: "892",
  //   subLabel: "71.4% completion",
  //   icon: "⚡",
  //   iconBg: "#E7F9F1",
  //   iconColor: "#0F9D58",
  // },
];

function StatCard({ sumData, icon, trend, maxGuestData, expirationDate }) {
  // Format วันที่เป็นภาษาไทย
  const formatThaiDate = (dateString) => {
    try {
      const date = new Date(dateString);
      const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
      };
      return date.toLocaleDateString("th-TH", options);
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  return (
    <StatCardRoot>

      <IconContainer>{icon}</IconContainer>
      <div className="d-flex flex-column align-items-start justify-content-center">
        <StatLabel>{sumData.title}</StatLabel>
        <StatValue>{sumData.value}</StatValue>
        {maxGuestData && (
          <StatLabel>
            {`จำนวนผู้เข้าร่วมสูงสุด : ${maxGuestData === "unlimit" || maxGuestData === "unlimited"
              ? "ไม่จำกัด"
              : `${maxGuestData} คน`
              }`}
          </StatLabel>
        )}
        {expirationDate && (
          <ExpirationDateText>
            {`ใช้ได้ถึงวันที่ ${formatThaiDate(expirationDate)}`}
          </ExpirationDateText>
        )}
      </div>
    </StatCardRoot>
  );
}

const MaxGuestData = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  line-height: 1.5;
`;


// Styled SVG Icon Component for responsive sizing
const StyledIcon = styled.svg`
  width: 36px;
  height: 36px;
  
  @media (max-width: 480px) {
    width: 24px;
    height: 24px;
  }
`;

// Icon Components
const GroupIcon = () => (
  <StyledIcon xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path
      fill="#fff"
      d="M5 21q-.425 0-.712-.288T4 20v-3q0-.825.588-1.412T6 15h12q.825 0 1.413.588T20 17v3q0 .425-.288.713T19 21t-.712-.288T18 20v-3H6v3q0 .425-.288.713T5 21m-.5-7q-.625 0-1.062-.437T3 12.5t.438-1.062T4.5 11t1.063.438T6 12.5t-.437 1.063T4.5 14M7 14V5q0-.825.588-1.412T9 3h6q.825 0 1.413.588T17 5v9zm12.5 0q-.625 0-1.062-.437T18 12.5t.438-1.062T19.5 11t1.063.438T21 12.5t-.437 1.063T19.5 14"
    />
  </StyledIcon>
);

const UserIcon = () => (
  <StyledIcon xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path
      fill="#fff"
      d="M18 17h-2q-.425 0-.712-.288T15 16t.288-.712T16 15h2v-2q0-.425.288-.712T19 12t.713.288T20 13v2h2q.425 0 .713.288T23 16t-.288.713T22 17h-2v2q0 .425-.288.713T19 20t-.712-.288T18 19zM3 21q-.825 0-1.412-.587T1 19V5q0-.825.588-1.412T3 3h14q.825 0 1.413.588T19 5v4q0 .425-.288.713T18 10t-.712-.288T17 9V8H3v11h12q.425 0 .713.288T16 20t-.288.713T15 21z"
    />
  </StyledIcon>
);

const MonitorIcon = () => (
  <StyledIcon
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    <path
      fill="#ffffff"
      d="M20 3H4C2.9 3 2 3.9 2 5V15C2 16.1 2.9 17 4 17H8V19H6V21H18V19H16V17H20C21.1 17 22 16.1 22 15V5C22 3.9 21.1 3 20 3ZM20 15H4V5H20V15Z"
    />
  </StyledIcon>
);

const ArrowUpIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M8 4L12 8H9V12H7V8H4L8 4Z" fill="currentColor" />
  </svg>
);

const ArrowDownIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M8 12L4 8H7V4H9V8H12L8 12Z" fill="currentColor" />
  </svg>
);

export default function OverviewStats({ eventData, admin, eventQuotaData, maxGuestData, isToken, isBigPackage }) {
  const eventCount = eventData?.filter(item => item.ownerRole === admin?.role).length ?? 0;
  const eventQuota = eventData?.[0]?.package?.[0]?.package?.eventQuota ?? 0;
  const guestCount = eventData?.[0]?.guestStatusCounts?.total ?? 0;
  const maxGuest = eventData?.[0]?.package?.[0]?.package?.maxGuest ?? 0;

  const eventDetail = {
    value: `${eventCount}`,
    title: `จำนวนอีเวนท์ที่สร้าง`,
  };
  const guestDetail = {
    value: `${admin?.eventCredit ? admin?.eventCredit <= 0 ? 0 : admin?.eventCredit : eventCount == 0 ? isToken ? 1 : "ยังไม่เข้าสู่ระบบ" : 0}`,
    title: `จำนวนอีเวนท์ที่สร้างได้`,
  };

  const planName = admin?.role === "admin" ? (admin?.adminPurchases?.[0]?.package?.name ? admin?.adminPurchases?.[0]?.package?.name : "ยังไม่เข้าสู่ระบบ") : "แพ็คเกจพิเศษ";
  const planDetail = {
    value: `${planName}`,
    title: `การใช้งานแพ็กเกจ`,
  };

  // ดึง expirationDate จาก adminPurchases
  const expirationDate = admin?.adminPurchases?.[0]?.expirationDate || admin?.adminPurchases?.[0]?.expiresAt || null;

  return (
    <StatsContainer>
      <StatCard
        sumData={eventDetail}
        icon={<GroupIcon />}
        trend={{
          icon: <ArrowUpIcon />,
          text: `${eventQuota > 0 ? Math.round((eventCount / eventQuota) * 100) : 0
            }% quota used`,
          isPositive: true,
        }}
      />
      <Divider />
      <StatCard
        sumData={guestDetail}
        icon={<UserIcon />}
        trend={{
          icon: <ArrowDownIcon />,
          text: `${maxGuest > 0 ? Math.round((guestCount / maxGuest) * 100) : 0
            }% capacity`,
          isPositive: false,
        }}
      />
      {!isBigPackage && (
        <>
          <Divider />
          <StatCard
            sumData={planDetail}
            icon={<MonitorIcon />}
            maxGuestData={maxGuestData}
            expirationDate={expirationDate}
          />
        </>
      )}
    </StatsContainer>
  );
}

const StatsContainer = styled.section`
  display: flex;
  align-items: stretch;
  width: 100%;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 24px;
  gap: 0;

  @media (max-width: 1024px) {
    padding: 20px;
    gap: 0;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0;
    padding: 20px 16px;
    border-radius: 12px;
  }

  @media (max-width: 480px) {
    padding: 16px 12px;
  }
`;

const Divider = styled.div`
  width: 1px;
  background: #e5e7eb;
  margin: 0 24px;
  align-self: stretch;
  flex-shrink: 0;

  @media (max-width: 1024px) {
    margin: 0 20px;
  }

  @media (max-width: 768px) {
    width: 100%;
    height: 1px;
    margin: 20px 0;
  }

  @media (max-width: 480px) {
    margin: 16px 0;
  }
`;

const StatCardRoot = styled.div`
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  padding: 4px 0;

  @media (max-width: 768px) {
    gap: 12px;
    width: 100%;
    align-items: center;
    text-align: center;
    padding: 8px 0;
  }

  @media (max-width: 480px) {
    gap: 10px;
    padding: 4px 0;
  }
`;

const IconContainer = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #007fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-bottom: 4px;

  @media (max-width: 480px) {
    width: 40px;
    height: 40px;
    margin-bottom: 6px;
  }
`;

const StatLabel = styled.span`
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;

  @media (max-width: 820px) {
    font-size: 12px;
  }

`;

const ExpirationDateText = styled(StatLabel)`
  color: #f97316 !important;
  font-size: 0.875rem;
  font-weight: 500;
  margin-top: 4px;
  
  @media (max-width: 820px) {
    font-size: 11px;
  }
`;

const StatValue = styled.span`
  font-size: 1.5rem;
  font-weight: 700;
  color: #4a4a4a;
  word-break: break-word;
  margin: 4px 0;



  @media (max-width: 820px) {
    font-size: 1.5rem;
    margin: 4px 0;
  }
`;

const TrendIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  color: ${(props) => (props.$isPositive ? "#10b981" : "#ef4444")};
  font-size: 14px;
  line-height: 1.5;
  margin-top: 4px;

  @media (max-width: 768px) {
    font-size: 13px;
    gap: 5px;
    margin-top: 6px;
    justify-content: center;
  }

  @media (max-width: 480px) {
    font-size: 12px;
    gap: 4px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 4px;
  }

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;

    @media (max-width: 768px) {
      width: 15px;
      height: 15px;
    }

    @media (max-width: 480px) {
      width: 14px;
      height: 14px;
    }
  }
`;

const TrendText = styled.span`
  font-size: inherit;
  font-weight: 500;
  color: inherit;
  white-space: nowrap;

  @media (max-width: 768px) {
    white-space: normal;
  }

  @media (max-width: 480px) {
    white-space: normal;
    text-align: center;
    line-height: 1.4;
  }
`;
