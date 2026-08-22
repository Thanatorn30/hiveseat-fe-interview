"use client";

import React from "react";
import { useFormik } from "formik";
import EventDetailComponent from "@/components/events/EventDetailComponent";
import EventLayoutPreview from "@/components/events/EventLayoutPreview";
import BreadCrumb from "@/components/BreadCrumb";
import { logger } from "@/utils/logger";

export default function EventsPage() {
  const formik = useFormik({
    initialValues: {
      eventName: "",
      eventDate: "",
      location: "",
      seatingLayout: "center-stage",
      totalGuests: 100,
      guestsPerTable: 8,
      columns: 5,
      tableNumberingStyle: "numbers",
      backgroundImage: null,
      eventBackgroundImage: null,
    },
    validate: (values) => {
      const errors = {};
      if (!values.eventName) errors.eventName = "Required";
      if (!values.eventDate) errors.eventDate = "Required";
      if (!values.location) errors.location = "Required";
      if (!values.totalGuests || values.totalGuests <= 0)
        errors.totalGuests = "Must be greater than 0";
      if (!values.guestsPerTable || values.guestsPerTable <= 0)
        errors.guestsPerTable = "Must be greater than 0";
      if (!values.columns || values.columns <= 0)
        errors.columns = "Must be greater than 0";
      return errors;
    },
    onSubmit: async (values) => {
      // TODO: call API to create event
      logger.log("[events] submit", values);
    },
  });

  return (
    <PageRoot>
      <BreadCrumb />
      <PageHeader>
        <div>
          <PageTitle>สร้างอีเวนท์ใหม่</PageTitle>
          <PageSubtitle>
            กำหนดรายละเอียดอีเวนท์และการจัดตำแหน่งที่นั่ง
          </PageSubtitle>
        </div>
      </PageHeader>

      <ContentGrid>
        <EventDetailComponent formik={formik} />
        <EventLayoutPreview values={formik.values} />
      </ContentGrid>
    </PageRoot>
  );
}

const PageRoot = (props) => (
  <div
    style={{
      padding: 16,
      display: "flex",
      flexDirection: "column",
      gap: 16,
      background: "#ffffff",
      minHeight: "calc(100vh - 56px)",
    }}
    {...props}
  />
);

const PageHeader = (props) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      color: "#e5e7eb",
    }}
    {...props}
  />
);

const PageTitle = (props) => (
  <h1
    style={{
      margin: 0,
      fontSize: 18,
      fontWeight: 600,
      color: "#000000",
    }}
    {...props}
  />
);

const PageSubtitle = (props) => (
  <p
    style={{
      margin: "4px 0 0",
      fontSize: 12,
      color: "#9ca3af",
    }}
    {...props}
  />
);

const ContentGrid = (props) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 16,
      alignItems: "flex-start",
    }}
    {...props}
  />
);
