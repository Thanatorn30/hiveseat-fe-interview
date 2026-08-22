"use client";

import React, { useState, useMemo, useEffect } from "react";
import styled from "styled-components";
import { useFormik } from "formik";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";
import AppInput from "@/components/formComponent/AppInput";
import { deletePackage, getPackageById, updatePackage, createPackage } from "@/services/api/module/packages";

const EXPIRATION_TIME_OPTIONS = [
  { id: "3", name: "3 เดือน" },
  { id: "6", name: "6 เดือน" },
  { id: "9", name: "9 เดือน" },
  { id: "12", name: "12 เดือน" },
];

function PackageController({ packages = [], isLoading = false, onDelete, onEdit }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    packageId: null,
    packageName: "",
  });
  const [editModal, setEditModal] = useState({
    open: false,
    packageId: null,
    loading: false,
  });
  const [createModal, setCreateModal] = useState({
    open: false,
  });
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  // Filter packages by name
  const filteredPackages = useMemo(() => {
    if (!searchTerm.trim()) {
      return packages;
    }

    const term = searchTerm.trim().toLowerCase();
    return packages.filter((pkg) => {
      const name = (pkg.name || "").toLowerCase();
      const description = (pkg.description || "").toLowerCase();
      return name.includes(term) || description.includes(term);
    });
  }, [packages, searchTerm]);

  const editFormik = useFormik({
    enableReinitialize: false,
    initialValues: {
      name: "",
      description: "",
      price: "0",
      oldPrice: "0",
      eventQuota: "",
      maxGuest: "",
      stripePriceId: "",
      features: [],
      isVisible: true,
      indexItem: "",
      isExport: true,
      isCheckIn: true,
      isPreview: true,
      isImport: true,
      isBigPackage: false,
      expirationTime: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.name?.trim()) {
        errors.name = "กรุณาระบุชื่อแพ็กเกจ";
      }

      if (!values.description?.trim()) {
        errors.description = "กรุณาระบุรายละเอียด";
      }

      if (!values.price || Number(values.price) < 0) {
        errors.price = "ราคาต้องมากกว่าหรือเท่ากับ 0";
      }

      if (!values.eventQuota) {
        errors.eventQuota = "จำนวนอีเวนต์ต้องมากกว่า 0";
      }

      if (!values.maxGuest) {
        errors.maxGuest = "จำนวนผู้ร่วมงานต้องมากกว่า 0";
      }

      return errors;
    },
    onSubmit: async (values) => {
      if (!editModal.packageId) return;

      try {
        // Convert features array to object
        const featuresObject = {};
        values.features.forEach((feature) => {
          if (feature.key && feature.key.trim()) {
            // Try to parse value as boolean, number, or keep as string
            let parsedValue = feature.value;
            if (feature.value === "true") parsedValue = true;
            else if (feature.value === "false") parsedValue = false;
            else if (!isNaN(feature.value) && feature.value !== "") parsedValue = Number(feature.value);
            
            featuresObject[feature.key.trim()] = parsedValue;
          }
        });

        const payload = {
          name: values.name.trim(),
          description: values.description.trim(),
          price: String(values.price),
          oldPrice: String(values.oldPrice || "0"),
          eventQuota: String(values.eventQuota),
          maxGuest: String(values.maxGuest),
          stripePriceId: values.stripePriceId?.trim() || "",
          features: featuresObject,
          isVisible: values.isVisible,
          indexItem: values.indexItem != null ? String(values.indexItem).trim() : "",
          isExport: values.isExport ?? true,
          isCheckIn: values.isCheckIn ?? true,
          isPreview: values.isPreview ?? true,
          isImport: values.isImport ?? true,
          isBigPackage: values.isBigPackage ?? false,
          expirationTime: values.expirationTime !== "" && values.expirationTime != null ? Number(values.expirationTime) : undefined,
        };

        await updatePackage(editModal.packageId, payload);

        setAlertState({
          open: true,
          title: "อัปเดตสำเร็จ",
          description: "แก้ไขข้อมูลแพ็กเกจเรียบร้อยแล้ว",
          type: "success",
        });

        setEditModal({ open: false, packageId: null, loading: false });
        editFormik.resetForm();

        // Call onEdit callback if provided (for parent component to handle refresh)
        if (onEdit) {
          await onEdit(editModal.packageId);
        }
      } catch (error) {
        setAlertState({
          open: true,
          title: "อัปเดตล้มเหลว",
          description: error.message || "ไม่สามารถอัปเดตข้อมูลได้",
          type: "error",
        });
      }
    },
  });

  const createFormik = useFormik({
    enableReinitialize: false,
    initialValues: {
      name: "",
      description: "",
      price: "0",
      oldPrice: "0",
      eventQuota: "",
      maxGuest: "",
      stripePriceId: "",
      features: [],
      isVisible: true,
      indexItem: "",
      isExport: true,
      isCheckIn: true,
      isPreview: true,
      isImport: true,
      isBigPackage: false,
      expirationTime: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.name?.trim()) {
        errors.name = "กรุณาระบุชื่อแพ็กเกจ";
      }

      if (!values.description?.trim()) {
        errors.description = "กรุณาระบุรายละเอียด";
      }

      if (!values.price || Number(values.price) < 0) {
        errors.price = "ราคาต้องมากกว่าหรือเท่ากับ 0";
      }

      if (!values.eventQuota) {
        errors.eventQuota = "จำนวนอีเวนต์ต้องมากกว่า 0";
      }

      if (!values.maxGuest) {
        errors.maxGuest = "จำนวนผู้ร่วมงานต้องมากกว่า 0";
      }

      return errors;
    },
    onSubmit: async (values) => {
      try {
        // Convert features array to object
        const featuresObject = {};
        values.features.forEach((feature) => {
          if (feature.key && feature.key.trim()) {
            // Try to parse value as boolean, number, or keep as string
            let parsedValue = feature.value;
            if (feature.value === "true") parsedValue = true;
            else if (feature.value === "false") parsedValue = false;
            else if (!isNaN(feature.value) && feature.value !== "") parsedValue = Number(feature.value);
            
            featuresObject[feature.key.trim()] = parsedValue;
          }
        });

        const payload = {
          name: values.name.trim(),
          description: values.description.trim(),
          price: String(values.price),
          oldPrice: String(values.oldPrice || "0"),
          eventQuota: String(values.eventQuota),
          maxGuest: String(values.maxGuest),
          stripePriceId: values.stripePriceId?.trim() || "",
          features: featuresObject,
          isVisible: values.isVisible,
          indexItem: values.indexItem != null ? String(values.indexItem).trim() : "",
          isExport: values.isExport ?? true,
          isCheckIn: values.isCheckIn ?? true,
          isPreview: values.isPreview ?? true,
          isImport: values.isImport ?? true,
          isBigPackage: values.isBigPackage ?? false,
          expirationTime: values.expirationTime !== "" && values.expirationTime != null ? Number(values.expirationTime) : undefined,
        };

        await createPackage(payload);

        setAlertState({
          open: true,
          title: "สร้างสำเร็จ",
          description: "สร้างแพ็กเกจใหม่เรียบร้อยแล้ว",
          type: "success",
        });

        setCreateModal({ open: false });
        createFormik.resetForm();

        // Call onEdit callback if provided (for parent component to handle refresh)
        if (onEdit) {
          await onEdit();
        }
      } catch (error) {
        setAlertState({
          open: true,
          title: "สร้างล้มเหลว",
          description: error.message || "ไม่สามารถสร้างแพ็กเกจได้",
          type: "error",
        });
      }
    },
  });

  const handleDeleteClick = (pkg) => {
    setDeleteModal({
      open: true,
      packageId: pkg.id,
      packageName: pkg.name || "แพ็กเกจ",
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.packageId) return;

    try {
      // Call deletePackage API
      await deletePackage(deleteModal.packageId);

      // Call onDelete callback if provided (for parent component to handle refresh)
      if (onDelete) {
        await onDelete(deleteModal.packageId);
      }

      setAlertState({
        open: true,
        title: "ลบสำเร็จ",
        description: `ลบข้อมูล ${deleteModal.packageName} เรียบร้อยแล้ว`,
        type: "success",
      });
      setDeleteModal({ open: false, packageId: null, packageName: "" });
    } catch (error) {
      setAlertState({
        open: true,
        title: "ลบล้มเหลว",
        description: error.message || "ไม่สามารถลบข้อมูลได้",
        type: "error",
      });
      setDeleteModal({ open: false, packageId: null, packageName: "" });
    }
  };

  const handleEditClick = async (pkg) => {
    setEditModal({
      open: true,
      packageId: pkg.id,
      loading: true,
    });

    try {
      const response = await getPackageById(pkg.id);
      const packageData = response?.data || response || {};
      
      // Convert features object to array
      const featuresArray = [];
      if (packageData.features && typeof packageData.features === "object") {
        Object.entries(packageData.features).forEach(([key, value]) => {
          featuresArray.push({
            key: key,
            value: String(value),
          });
        });
      }

      // Set form values
      editFormik.setValues({
        name: packageData.name || "",
        description: packageData.description || "",
        price: packageData.price || "0",
        oldPrice: packageData.oldPrice || "0",
        eventQuota: packageData.eventQuota || "",
        maxGuest: packageData.maxGuest || "",
        stripePriceId: packageData.stripePriceId || "",
        features: featuresArray.length > 0 ? featuresArray : [],
        isVisible: packageData.isVisible !== false,
        indexItem: packageData.indexItem != null ? String(packageData.indexItem) : "",
        isExport: packageData.isExport !== false,
        isCheckIn: packageData.isCheckIn !== false,
        isPreview: packageData.isPreview !== false,
        isImport: packageData.isImport !== false,
        isBigPackage: packageData.isBigPackage === true,
        expirationTime: packageData.expirationTime != null ? String(packageData.expirationTime) : "",
      });

      setEditModal((prev) => ({ ...prev, loading: false }));
    } catch (error) {
      setEditModal({ open: false, packageId: null, loading: false });
      setAlertState({
        open: true,
        title: "โหลดข้อมูลไม่สำเร็จ",
        description: error.message || "ไม่สามารถโหลดข้อมูลแพ็กเกจได้",
        type: "error",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <Header>
          <Title>Package Controller</Title>
          <Subtitle>จัดการแพ็กเกจทั้งหมด</Subtitle>
        </Header>
        <LoadingStateWrapper>
          <LoadingState message="กำลังโหลดข้อมูลแพ็กเกจ..." />
        </LoadingStateWrapper>
      </Card>
    );
  }

  if (!packages || packages.length === 0) {
    return (
      <Card>
        <Header>
          <Title>Package Controller</Title>
          <Subtitle>จัดการแพ็กเกจทั้งหมด</Subtitle>
        </Header>
        <EmptyState>
          <EmptyText>ไม่มีข้อมูลแพ็กเกจ</EmptyText>
        </EmptyState>
      </Card>
    );
  }

  const handleCreateClick = () => {
    setCreateModal({ open: true });
    createFormik.resetForm();
  };

  return (
    <Card>
      <HeaderRow>
        <Header>
          <Title>Package Controller</Title>
          <Subtitle>จัดการแพ็กเกจทั้งหมด</Subtitle>
        </Header>
        <CreateButton type="button" onClick={handleCreateClick}>
          <AddIcon fontSize="small" />
          <span>สร้างแพ็กเกจ</span>
        </CreateButton>
      </HeaderRow>

      <SearchContainer>
        <SearchInputWrapper>
          <SearchIconWrapper>
            <SearchIcon fontSize="small" />
          </SearchIconWrapper>
          <SearchInput
            type="text"
            placeholder="ค้นหาแพ็กเกจ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchInputWrapper>
      </SearchContainer>

      <TableContainer>
        <Table>
          <thead>
            <tr>
              <Th align="left">Name</Th>
              <Th align="left">Description</Th>
              <Th align="left">Big Package</Th>
              <Th align="left">{`หมดอายุ(เดือน)`}</Th>
              <Th align="right">Price</Th>
              <Th align="right">Old Price</Th>
              <Th align="right">Event Quota</Th>
              <Th align="right">Max Guest</Th>
              <Th align="center">Visible</Th>
              <Th align="center">Action</Th>
            </tr>
          </thead>
          <tbody>
            {filteredPackages.length === 0 ? (
              <Tr>
                <Td colSpan={8} align="center">
                  <EmptyText>ไม่พบข้อมูลที่ค้นหา</EmptyText>
                </Td>
              </Tr>
            ) : (
              filteredPackages.map((pkg) => {
                // Format price
                const priceValue = Number(pkg.price ?? 0);
                const formattedPrice =
                  Number.isFinite(priceValue) && priceValue > 0
                    ? `฿${priceValue.toLocaleString("th-TH")}`
                    : "ฟรี";

                // Format old price
                const oldPriceValue = Number(pkg.oldPrice ?? 0);
                const formattedOldPrice =
                  Number.isFinite(oldPriceValue) && oldPriceValue > 0
                    ? `฿${oldPriceValue.toLocaleString("th-TH")}`
                    : "-";

                return (
                  <Tr key={pkg.id}>
                    <Td align="left">
                      <NameText>{pkg.name || "-"}</NameText>
                    </Td>
                    <Td align="left">
                      <Text>{pkg.description || "-"}</Text>
                    </Td>
                    <Td align="left">
                      <Text>{pkg.isBigPackage ? "True" : "-"}</Text>
                    </Td>
                    <Td align="left">
                      <Text>{pkg.expirationTime ? pkg.expirationTime : "-"}</Text>
                    </Td>
                    <Td align="right">
                      <PriceText>{formattedPrice}</PriceText>
                    </Td>
                    <Td align="right">
                      <OldPriceText>{formattedOldPrice}</OldPriceText>
                    </Td>
                    <Td align="right">
                      <Text>{pkg.eventQuota || "-"}</Text>
                    </Td>
                    <Td align="right">
                      <Text>{pkg.maxGuest || "-"}</Text>
                    </Td>
                    <Td align="center">
                      <VisibleBadge $visible={pkg.isVisible == false}>
                        {pkg.isVisible == false ? "แสดง" : "ไม่แสดง"}
                      </VisibleBadge>
                    </Td>
                    <Td align="center">
                      <ActionButtons>
                        <EditButton
                          type="button"
                          aria-label="Edit package"
                          onClick={() => handleEditClick(pkg)}
                        >
                          <EditIcon fontSize="small" />
                        </EditButton>
                        <DeleteButton
                          type="button"
                          aria-label="Delete package"
                          onClick={() => handleDeleteClick(pkg)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </DeleteButton>
                      </ActionButtons>
                    </Td>
                  </Tr>
                );
              })
            )}
          </tbody>
        </Table>
      </TableContainer>

      <AlertComponent
        open={deleteModal.open}
        onClose={() =>
          setDeleteModal({ open: false, packageId: null, packageName: "" })
        }
        onConfirm={handleConfirmDelete}
        title="ยืนยันการลบ"
        description={`คุณต้องการลบ ${deleteModal.packageName} หรือไม่?`}
        type="confirm"
        confirmButtonLabel="ลบ"
        cancelButtonLabel="ยกเลิก"
      />

      <AlertComponent
        open={alertState.open}
        onClose={() => setAlertState({ ...alertState, open: false })}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />

      {/* Edit Modal */}
      {editModal.open && (
        <ModalOverlay>
          <ModalCard>
            <ModalHeader>
              <ModalTitle>แก้ไขแพ็กเกจ</ModalTitle>
              {/* <ModalCloseButton
                type="button"
                onClick={() => setEditModal({ open: false, packageId: null, loading: false })}
              >
                ×
              </ModalCloseButton> */}
            </ModalHeader>
            {editModal.loading ? (
              <ModalBody>
                <LoadingStateWrapper>
                  <LoadingState message="กำลังโหลดข้อมูล..." />
                </LoadingStateWrapper>
              </ModalBody>
            ) : (
              <ModalForm onSubmit={editFormik.handleSubmit}>
                <ModalBody>
                  <AppInput
                    formik={editFormik}
                    name="name"
                    label="ชื่อแพ็กเกจ"
                    placeholder="กรุณาระบุชื่อแพ็กเกจ"
                    required
                  />
                  <AppInput
                    formik={editFormik}
                    name="description"
                    label="รายละเอียด"
                    type="textarea"
                    placeholder="กรุณาระบุรายละเอียด"
                    required
                  />
                  <AppInput
                    formik={editFormik}
                    name="price"
                    label="ราคา"
                    type="text"
                    placeholder="0"
                    required
                  />
                  <AppInput
                    formik={editFormik}
                    name="oldPrice"
                    label="ราคาเดิม"
                    type="text"
                    placeholder="0"
                  />
                  <AppInput
                    formik={editFormik}
                    name="eventQuota"
                    label="จำนวนอีเวนต์สูงสุด"
                    type="text"
                    placeholder="1"
                    required
                  />
                  <AppInput
                    formik={editFormik}
                    name="maxGuest"
                    label="จำนวนผู้ร่วมงานสูงสุด"
                    // type="number"
                    placeholder="50"
                    required
                  />
                  <AppInput
                    formik={editFormik}
                    name="stripePriceId"
                    label="Stripe Price ID"
                    placeholder="กรุณาระบุ Stripe Price ID"
                  />
                  <AppInput
                    formik={editFormik}
                    name="indexItem"
                    label="Index Item"
                    type="text"
                    placeholder="กรุณาระบุ Index Item"
                  />
                  <AppInput
                    formik={editFormik}
                    name="expirationTime"
                    label="ระยะเวลาหมดอายุ"
                    type="select"
                    placeholder="เลือกจำนวนเดือน"
                    data={EXPIRATION_TIME_OPTIONS}
                  />
                  
                  {/* Features Section */}
                  <FeaturesSection>
                    <FeaturesHeader>
                      <FeaturesLabel>Features</FeaturesLabel>
                      <AddFeatureButton
                        type="button"
                        onClick={() => {
                          const currentFeatures = editFormik.values.features || [];
                          editFormik.setFieldValue("features", [
                            ...currentFeatures,
                            { key: "", value: "" },
                          ]);
                        }}
                      >
                        <AddIcon style={{ fontSize: 18 }} />
                        เพิ่ม Feature
                      </AddFeatureButton>
                    </FeaturesHeader>
                    {editFormik.values.features?.map((feature, index) => (
                      <FeatureRow key={index}>
                        <FeatureInput
                          type="text"
                          placeholder="Feature Key (เช่น qrCheckIn)"
                          value={feature.key || ""}
                          onChange={(e) => {
                            const newFeatures = [...editFormik.values.features];
                            newFeatures[index] = { ...newFeatures[index], key: e.target.value };
                            editFormik.setFieldValue("features", newFeatures);
                          }}
                        />
                        <FeatureInput
                          type="text"
                          placeholder="Value (true/false/string/number)"
                          value={feature.value || ""}
                          onChange={(e) => {
                            const newFeatures = [...editFormik.values.features];
                            newFeatures[index] = { ...newFeatures[index], value: e.target.value };
                            editFormik.setFieldValue("features", newFeatures);
                          }}
                        />
                        <RemoveFeatureButton
                          type="button"
                          onClick={() => {
                            const newFeatures = editFormik.values.features.filter((_, i) => i !== index);
                            editFormik.setFieldValue("features", newFeatures);
                          }}
                        >
                          <RemoveIcon style={{ fontSize: 18 }} />
                        </RemoveFeatureButton>
                      </FeatureRow>
                    ))}
                  </FeaturesSection>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsVisible"
                      checked={editFormik.values.isVisible}
                      onChange={(e) => editFormik.setFieldValue("isVisible", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsVisible">ปิด package</CheckboxLabel>
                  </CheckboxWrapper>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsExport"
                      checked={editFormik.values.isExport}
                      onChange={(e) => editFormik.setFieldValue("isExport", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsExport">เปิดใช้งาน Export</CheckboxLabel>
                  </CheckboxWrapper>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsCheckIn"
                      checked={editFormik.values.isCheckIn}
                      onChange={(e) => editFormik.setFieldValue("isCheckIn", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsCheckIn">เปิดใช้งาน Check-In</CheckboxLabel>
                  </CheckboxWrapper>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsPreview"
                      checked={editFormik.values.isPreview}
                      onChange={(e) => editFormik.setFieldValue("isPreview", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsPreview">เปิดใช้งาน Preview</CheckboxLabel>
                  </CheckboxWrapper>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsImport"
                      checked={editFormik.values.isImport}
                      onChange={(e) => editFormik.setFieldValue("isImport", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsImport">เปิดใช้งาน Import</CheckboxLabel>
                  </CheckboxWrapper>

                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="editIsBigPackage"
                      checked={editFormik.values.isBigPackage ?? false}
                      onChange={(e) => editFormik.setFieldValue("isBigPackage", e.target.checked)}
                    />
                    <CheckboxLabel htmlFor="editIsBigPackage">Big Package</CheckboxLabel>
                  </CheckboxWrapper>
                </ModalBody>
                <ModalFooter>
                  <ModalSecondaryButton
                    type="button"
                    onClick={() => {
                      setEditModal({ open: false, packageId: null, loading: false });
                      editFormik.resetForm();
                    }}
                    disabled={editFormik.isSubmitting}
                  >
                    ยกเลิก
                  </ModalSecondaryButton>
                  <ModalPrimaryButton type="submit" disabled={editFormik.isSubmitting}>
                    {editFormik.isSubmitting ? "กำลังบันทึก..." : "บันทึก"}
                  </ModalPrimaryButton>
                </ModalFooter>
              </ModalForm>
            )}
          </ModalCard>
        </ModalOverlay>
      )}

      {/* Create Modal */}
      {createModal.open && (
        <ModalOverlay>
          <ModalCard>
            <ModalHeader>
              <ModalTitle>สร้างแพ็กเกจใหม่</ModalTitle>
              {/* <ModalCloseButton
                type="button"
                onClick={() => {
                  setCreateModal({ open: false });
                  createFormik.resetForm();
                }}
              >
                ×
              </ModalCloseButton> */}
            </ModalHeader>
            <ModalForm onSubmit={createFormik.handleSubmit}>
              <ModalBody>
                <AppInput
                  formik={createFormik}
                  name="name"
                  label="ชื่อแพ็กเกจ"
                  placeholder="กรุณาระบุชื่อแพ็กเกจ"
                  required
                />
                <AppInput
                  formik={createFormik}
                  name="description"
                  label="รายละเอียด"
                  type="textarea"
                  placeholder="กรุณาระบุรายละเอียด"
                  required
                />
                <AppInput
                  formik={createFormik}
                  name="price"
                  label="ราคา"
                  type="text"
                  placeholder="0"
                  required
                />
                <AppInput
                  formik={createFormik}
                  name="oldPrice"
                  label="ราคาเดิม"
                  type="text"
                  placeholder="0"
                />
                <AppInput
                  formik={createFormik}
                  name="eventQuota"
                  label="จำนวนอีเวนต์สูงสุด"
                  type="text"
                  placeholder="1"
                  required
                />
                <AppInput
                  formik={createFormik}
                  name="maxGuest"
                  label="จำนวนผู้ร่วมงานสูงสุด"
                  placeholder="50"
                  required
                />
                <AppInput
                  formik={createFormik}
                  name="stripePriceId"
                  label="Stripe Price ID"
                  placeholder="กรุณาระบุ Stripe Price ID"
                />
                <AppInput
                  formik={createFormik}
                  name="indexItem"
                  label="Index Item"
                  type="text"
                  placeholder="กรุณาระบุ Index Item"
                />
                <AppInput
                  formik={createFormik}
                  name="expirationTime"
                  label="ระยะเวลาหมดอายุ"
                  type="select"
                  placeholder="เลือกจำนวนเดือน"
                  data={EXPIRATION_TIME_OPTIONS}
                />
                
                {/* Features Section */}
                <FeaturesSection>
                  <FeaturesHeader>
                    <FeaturesLabel>Features</FeaturesLabel>
                    <AddFeatureButton
                      type="button"
                      onClick={() => {
                        const currentFeatures = createFormik.values.features || [];
                        createFormik.setFieldValue("features", [
                          ...currentFeatures,
                          { key: "", value: "" },
                        ]);
                      }}
                    >
                      <AddIcon style={{ fontSize: 18 }} />
                      เพิ่ม Feature
                    </AddFeatureButton>
                  </FeaturesHeader>
                  {createFormik.values.features?.map((feature, index) => (
                    <FeatureRow key={index}>
                      <FeatureInput
                        type="text"
                        placeholder="Feature Key (เช่น qrCheckIn)"
                        value={feature.key || ""}
                        onChange={(e) => {
                          const newFeatures = [...createFormik.values.features];
                          newFeatures[index] = { ...newFeatures[index], key: e.target.value };
                          createFormik.setFieldValue("features", newFeatures);
                        }}
                      />
                      <FeatureInput
                        type="text"
                        placeholder="Value (true/false/string/number)"
                        value={feature.value || ""}
                        onChange={(e) => {
                          const newFeatures = [...createFormik.values.features];
                          newFeatures[index] = { ...newFeatures[index], value: e.target.value };
                          createFormik.setFieldValue("features", newFeatures);
                        }}
                      />
                      <RemoveFeatureButton
                        type="button"
                        onClick={() => {
                          const newFeatures = createFormik.values.features.filter((_, i) => i !== index);
                          createFormik.setFieldValue("features", newFeatures);
                        }}
                      >
                        <RemoveIcon style={{ fontSize: 18 }} />
                      </RemoveFeatureButton>
                    </FeatureRow>
                  ))}
                </FeaturesSection>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsVisible"
                    checked={createFormik.values.isVisible}
                    onChange={(e) => createFormik.setFieldValue("isVisible", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsVisible">ปิด package</CheckboxLabel>
                </CheckboxWrapper>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsExport"
                    checked={createFormik.values.isExport}
                    onChange={(e) => createFormik.setFieldValue("isExport", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsExport">เปิดใช้งาน Export</CheckboxLabel>
                </CheckboxWrapper>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsCheckIn"
                    checked={createFormik.values.isCheckIn}
                    onChange={(e) => createFormik.setFieldValue("isCheckIn", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsCheckIn">เปิดใช้งาน Check-In</CheckboxLabel>
                </CheckboxWrapper>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsPreview"
                    checked={createFormik.values.isPreview}
                    onChange={(e) => createFormik.setFieldValue("isPreview", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsPreview">เปิดใช้งาน Preview</CheckboxLabel>
                </CheckboxWrapper>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsImport"
                    checked={createFormik.values.isImport}
                    onChange={(e) => createFormik.setFieldValue("isImport", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsImport">เปิดใช้งาน Import</CheckboxLabel>
                </CheckboxWrapper>

                <CheckboxWrapper>
                  <Checkbox
                    type="checkbox"
                    id="createIsBigPackage"
                    checked={createFormik.values.isBigPackage ?? false}
                    onChange={(e) => createFormik.setFieldValue("isBigPackage", e.target.checked)}
                  />
                  <CheckboxLabel htmlFor="createIsBigPackage">Big Package</CheckboxLabel>
                </CheckboxWrapper>
              </ModalBody>
              <ModalFooter>
                <ModalSecondaryButton
                  type="button"
                  onClick={() => {
                    setCreateModal({ open: false });
                    createFormik.resetForm();
                  }}
                  disabled={createFormik.isSubmitting}
                >
                  ยกเลิก
                </ModalSecondaryButton>
                <ModalPrimaryButton type="submit" disabled={createFormik.isSubmitting}>
                  {createFormik.isSubmitting ? "กำลังสร้าง..." : "สร้าง"}
                </ModalPrimaryButton>
              </ModalFooter>
            </ModalForm>
          </ModalCard>
        </ModalOverlay>
      )}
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
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const CreateButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  background: #007fff;
  color: #ffffff;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    background: #0066cc;
  }

  &:active {
    background: #0052a3;
  }
`;

const Title = styled.h2`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const TableContainer = styled.div`
  overflow-x: auto;
  margin-top: 4px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
`;

const Th = styled.th`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  white-space: nowrap;
`;

const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const NameText = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #111827;
`;

const Text = styled.div`
  font-size: 12px;
  color: #374151;
`;

const PriceText = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #059669;
`;
const OldPriceText = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #960c05;
`;

const VisibleBadge = styled.span`
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  background: ${(p) => (p.$visible ? "#d1fae5" : "#fee2e2")};
  color: ${(p) => (p.$visible ? "#065f46" : "#991b1b")};
`;

const ActionButtons = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const EditButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #007fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #eff6ff;
  }
`;

const DeleteButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #ef4444;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #fef2f2;
  }
`;

// Edit Modal Styles
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
`;

const ModalCloseButton = styled.button`
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f3f4f6;
  }
`;

const ModalForm = styled.form`
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
`;

const ModalBody = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  flex-shrink: 0;
`;

const ModalSecondaryButton = styled.button`
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #f9fafb;
    border-color: #9ca3af;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ModalPrimaryButton = styled.button`
  padding: 8px 16px;
  border: none;
  background: #007fff;
  color: #ffffff;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #0066cc;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CheckboxWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  cursor: pointer;
`;

const CheckboxLabel = styled.label`
  font-size: 14px;
  color: #374151;
  cursor: pointer;
`;

const FeaturesSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
`;

const FeaturesHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const FeaturesLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const AddFeatureButton = styled.button`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  color: #007fff;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f0f9ff;
    border-color: #0066cc;
  }
`;

const FeatureRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const FeatureInput = styled.input`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 13px;
  background: #ffffff;
  color: #111827;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #007fff;
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const RemoveFeatureButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border: 1px solid #ef4444;
  background: #ffffff;
  color: #ef4444;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;

  &:hover {
    background: #fef2f2;
    border-color: #dc2626;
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

const SearchContainer = styled.div`
  margin-top: 12px;
  margin-bottom: 8px;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  transition: border-color 0.2s;

  &:focus-within {
    border-color: #007fff;
  }
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  pointer-events: none;
  z-index: 1;
`;

const SearchInput = styled.input`
  flex: 1;
  width: 100%;
  padding: 8px 12px 8px 40px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  background: transparent;
  color: #111827;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
  }
`;

export default PackageController;

