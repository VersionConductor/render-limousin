import { apiRequest } from "@/services/api";
import { confirmDialog, toast } from "@/utils/sweetalert";
import { usePage } from "@inertiajs/react";
import { createContext, startTransition, useContext, useEffect, useMemo, useState } from "react";

const AddressContext = createContext(null);

export function AddressContextProvider({ children }) {
  const { addresses: initialAddresses = [] } = usePage().props;
  const [addresses, setAddresses] = useState(() => initialAddresses ?? []);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressFormError, setAddressFormError] = useState(null);

  useEffect(() => {
    const next = initialAddresses ?? [];

    startTransition(() => {
      setAddresses((current) =>
        JSON.stringify(current) === JSON.stringify(next) ? current : next
      );
    });
  }, [initialAddresses]);

  const emptyAddress = {
    address_type: "shipping",
    recipient_name: "",
    address_line: "",
    address_line_2: "",
    city: "dhaka",
    state_province: "dhaka",
    zip_code: "1205",
    country_code: "BD",
    phone: "",
    is_default: false,
  };

  const [addressFormData, setAddressFormData] = useState(emptyAddress);

  const openAddAddressModal = () => {
    setEditingAddress(null);
    setAddressFormData({
      ...emptyAddress,
      is_default: addresses.length === 0,
    });
    setAddressFormError(null);
    setIsAddressModalOpen(true);
  };

  const openEditAddressModal = (address) => {
    setEditingAddress(address);
    const isBD = (address.country_code ?? "BD").toUpperCase() === "BD";

    setAddressFormData({
      address_type: address.address_type ?? "shipping",
      recipient_name: address.recipient_name ?? "",
      address_line: address.address_line ?? "",
      address_line_2: address.address_line_2 ?? "",
      city: isBD ? (address.city ?? "").toLowerCase() : (address.city ?? ""),
      state_province: isBD
        ? (address.state_province ?? "").toLowerCase()
        : (address.state_province ?? ""),
      zip_code: address.zip_code ?? "",
      country_code: address.country_code ?? "BD",
      phone: address.phone ?? "",
      is_default: Boolean(address.is_default),
    });
    setAddressFormError(null);
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = async (event) => {
    event.preventDefault();
    setIsSavingAddress(true);
    setAddressFormError(null);

    const isEditing = Boolean(editingAddress);
    const url = isEditing ? `/addresses/${editingAddress.id}` : "/addresses";
    const method = isEditing ? "PATCH" : "POST";

    try {
      const data = await apiRequest(url, {
        method,
        body: JSON.stringify({ ...addressFormData, country: addressFormData.country_code }),
      });

      setAddresses(data.addresses);
      setIsAddressModalOpen(false);
      toast.success(
        data.message || (isEditing ? "Address updated." : "Address added.")
      );
    } catch (error) {
      const message = error.message || "Failed to save address.";
      setAddressFormError(message);
      toast.error(message);
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    const confirmed = await confirmDialog({
      title: "Delete this address?",
      text: "This action cannot be undone.",
      confirmButtonText: "Yes, Delete",
      icon: "warning",
    });

    if (confirmed) {
      await deleteAddress(id);
    }
  };

  const deleteAddress = async (id) => {
    try {
      const data = await apiRequest(`/addresses/${id}`, {
        method: "DELETE",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      setAddresses(data.addresses);
      toast.success(data.message || "Address deleted successfully.");
    } catch (error) {
      toast.error(error.message || "Failed to delete address.");
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      const data = await apiRequest(`/addresses/${id}/default`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      setAddresses(data.addresses);
      toast.success(data.message || "Default address updated.");
    } catch (error) {
      toast.error(error.message || "Failed to set default address.");
    }
  };

  const value = useMemo(
    () => ({
      addresses,
      isAddressModalOpen,
      setIsAddressModalOpen,
      editingAddress,
      isSavingAddress,
      addressFormError,
      addressFormData,
      setAddressFormData,
      openAddAddressModal,
      openEditAddressModal,
      handleSaveAddress,
      handleDeleteAddress,
      handleSetDefaultAddress,
    }),
    [
      addresses,
      isAddressModalOpen,
      editingAddress,
      isSavingAddress,
      addressFormError,
      addressFormData,
    ]
  );

  return (
    <AddressContext.Provider value={value}>
      {children}
    </AddressContext.Provider>
  );
}

export function useAddress() {
  const context = useContext(AddressContext);

  if (context === null) {
    throw new Error("useAddress must be used within an AddressContextProvider");
  }

  return context;
}
