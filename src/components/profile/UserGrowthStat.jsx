"use client";

import React, { useMemo, useState, useEffect } from "react";
import styled from "styled-components";
import LoadingState from "@/components/LoadingState";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function UserGrowthStat({ customers = [], isLoading = false }) {
  // ตรวจสอบขนาดหน้าจอสำหรับ responsive
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // จัดกลุ่มข้อมูลตาม createdAt และนับจำนวนผู้ใช้ใหม่ในแต่ละวัน
  const growthData = useMemo(() => {
    if (!customers || customers.length === 0) {
      return [];
    }

    // สร้าง Map เพื่อเก็บจำนวนผู้ใช้ใหม่ในแต่ละวัน
    const dateMap = new Map();

    customers.forEach((customer) => {
      if (customer.createdAt) {
        // แปลง createdAt เป็นวันที่ (YYYY-MM-DD)
        const date = new Date(customer.createdAt);
        const dateKey = date.toISOString().split("T")[0]; // ได้ YYYY-MM-DD

        // นับจำนวนผู้ใช้ใหม่ในแต่ละวัน
        dateMap.set(dateKey, (dateMap.get(dateKey) || 0) + 1);
      }
    });

    // แปลง Map เป็น Array และเรียงตามวันที่ (เก่าที่สุดก่อน) สำหรับกราฟ
    const result = Array.from(dateMap.entries())
      .map(([date, count]) => ({
        date,
        newUsers: count,
        // สำหรับกราฟ ใช้รูปแบบวันที่สั้นๆ
        dateLabel: new Date(date).toLocaleDateString("th-TH", {
          month: "short",
          day: "numeric",
        }),
      }))
      .sort((a, b) => {
        // เรียงตามวันที่ (เก่าที่สุดก่อน) สำหรับกราฟ
        return new Date(a.date) - new Date(b.date);
      });

    return result;
  }, [customers]);

  // ข้อมูลสำหรับตาราง (เรียงใหม่สุดก่อน)
  const tableData = useMemo(() => {
    return [...growthData].sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    });
  }, [growthData]);

  if (isLoading) {
    return (
      <Card>
        <Header>
          <Title>สถิติการเติบโตของผู้ใช้</Title>
          <Subtitle>จำนวนผู้ใช้ใหม่ในแต่ละวัน</Subtitle>
        </Header>
        <LoadingStateWrapper>
          <LoadingState message="กำลังโหลดข้อมูล..." />
        </LoadingStateWrapper>
      </Card>
    );
  }

  if (!customers || customers.length === 0 || growthData.length === 0) {
    return (
      <Card>
        <Header>
          <Title>สถิติการเติบโตของผู้ใช้</Title>
          <Subtitle>จำนวนผู้ใช้ใหม่ในแต่ละวัน</Subtitle>
        </Header>
        <EmptyState>
          <EmptyText>ไม่มีข้อมูล</EmptyText>
        </EmptyState>
      </Card>
    );
  }

  // ฟังก์ชันแปลงวันที่เป็นรูปแบบที่อ่านง่าย
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card>
      <Header>
        <Title>{`สถิติการเติบโตของผู้ใช้ รวม ${customers.length} คน`}</Title>
        <Subtitle>จำนวนผู้ใช้ใหม่ในแต่ละวัน</Subtitle>
      </Header>

      {/* กราฟ */}
      {growthData.length > 0 && (
        <ChartContainer>
          <ChartTitle>กราฟแสดงการเติบโตของผู้ใช้</ChartTitle>
          <ChartWrapper>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart
                data={growthData}
                margin={
                  isMobile
                    ? { top: 5, right: 5, left: -15, bottom: 70 }
                    : { top: 5, right: 10, left: -10, bottom: 60 }
                }
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#6b7280"
                  style={{ fontSize: isMobile ? "10px" : "12px" }}
                  angle={-45}
                  textAnchor="end"
                  height={isMobile ? 90 : 80}
                  interval={isMobile ? "preserveStartEnd" : 0}
                  tick={{ fontSize: isMobile ? "10px" : "12px" }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: isMobile ? "10px" : "12px" }}
                  tick={{ fontSize: isMobile ? "10px" : "12px" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: isMobile ? "11px" : "12px",
                    padding: isMobile ? "6px 8px" : "8px 12px",
                  }}
                  formatter={(value) => [`${value} คน`, "ผู้ใช้ใหม่"]}
                  labelFormatter={(label) => `วันที่: ${label}`}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: isMobile ? "11px" : "12px",
                    paddingTop: "10px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="newUsers"
                  stroke="#007fff"
                  strokeWidth={isMobile ? 1.5 : 2}
                  dot={{ fill: "#007fff", r: isMobile ? 3 : 4 }}
                  activeDot={{ r: isMobile ? 5 : 6 }}
                  name="ผู้ใช้ใหม่"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </ChartContainer>
      )}

      {/* กราฟแท่ง */}
      {/* {growthData.length > 0 && (
        <ChartContainer>
          <ChartTitle>กราฟแท่งแสดงจำนวนผู้ใช้ใหม่</ChartTitle>
          <ChartWrapper>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={growthData}
                margin={
                  isMobile
                    ? { top: 5, right: 5, left: -15, bottom: 70 }
                    : { top: 5, right: 10, left: -10, bottom: 60 }
                }
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#6b7280"
                  style={{ fontSize: isMobile ? "10px" : "12px" }}
                  angle={-45}
                  textAnchor="end"
                  height={isMobile ? 90 : 80}
                  interval={isMobile ? "preserveStartEnd" : 0}
                  tick={{ fontSize: isMobile ? "10px" : "12px" }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: isMobile ? "10px" : "12px" }}
                  tick={{ fontSize: isMobile ? "10px" : "12px" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: isMobile ? "11px" : "12px",
                    padding: isMobile ? "6px 8px" : "8px 12px",
                  }}
                  formatter={(value) => [`${value} คน`, "ผู้ใช้ใหม่"]}
                  labelFormatter={(label) => `วันที่: ${label}`}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: isMobile ? "11px" : "12px",
                    paddingTop: "10px",
                  }}
                />
                <Bar
                  dataKey="newUsers"
                  fill="#007fff"
                  name="ผู้ใช้ใหม่"
                  radius={isMobile ? [4, 4, 0, 0] : [8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </ChartContainer>
      )} */}

      {/* ตาราง */}
      <TableContainer>
        <TableTitle>รายละเอียดตามวันที่</TableTitle>
        <Table>
          <thead>
            <tr>
              <Th align="left">Date</Th>
              <Th align="right">NewUser</Th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((item, index) => (
              <Tr key={`${item.date}-${index}`}>
                <Td align="left">
                  <DateText>{formatDate(item.date)}</DateText>
                </Td>
                <Td align="right">
                  <CountText>{item.newUsers}</CountText>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableContainer>
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: 768px) {
    padding: 12px 14px 14px;
    border-radius: 12px;
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;

  @media (max-width: 768px) {
    font-size: 13px;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;

  @media (max-width: 768px) {
    font-size: 11px;
  }
`;

const ChartContainer = styled.div`
overflow: auto;
  margin-top: 16px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;

  @media (max-width: 768px) {
    margin-top: 12px;
    padding: 12px;
    border-radius: 6px;
  }
`;

const ChartWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    min-width: 500px;
  }
`;

const ChartTitle = styled.h3`
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: #111827;

  @media (max-width: 768px) {
    font-size: 12px;
    margin-bottom: 10px;
  }
`;

const TableContainer = styled.div`
  overflow-x: auto;
  margin-top: 16px;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    margin-top: 12px;
  }
`;

const TableTitle = styled.h3`
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: #111827;

  @media (max-width: 768px) {
    font-size: 12px;
    margin-bottom: 10px;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  min-width: 300px;

  @media (max-width: 768px) {
    font-size: 11px;
    min-width: 100%;
  }
`;

const Th = styled.th`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  white-space: nowrap;

  @media (max-width: 768px) {
    padding: 8px 10px;
    font-size: 11px;
  }
`;

const Td = styled.td`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  white-space: nowrap;

  @media (max-width: 768px) {
    padding: 8px 10px;
    font-size: 11px;
  }
`;

const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const DateText = styled.div`
  font-size: 13px;
  color: #374151;

  @media (max-width: 768px) {
    font-size: 11px;
  }
`;

const CountText = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #059669;

  @media (max-width: 768px) {
    font-size: 11px;
  }
`;

const EmptyState = styled.div`
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #6b7280;
`;

const LoadingStateWrapper = styled.div`
  padding: 40px 20px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export default UserGrowthStat;
