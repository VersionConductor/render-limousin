import React, { useMemo } from 'react';
import { useAddress } from "@/hooks/AddressContext";
import { AlertCircle, Edit2, Loader2, MapPin, Plus, Trash2, X } from "lucide-react";
import DashboardLayout from '@/Layouts/DashboardLayout';

const DEFAULT_DIVISIONS = [
    { value: 'Barishal', label: 'Barishal' },
    { value: 'Chattogram', label: 'Chattogram' },
    { value: 'Dhaka', label: 'Dhaka' },
    { value: 'Khulna', label: 'Khulna' },
    { value: 'Mymensingh', label: 'Mymensingh' },
    { value: 'Rajshahi', label: 'Rajshahi' },
    { value: 'Rangpur', label: 'Rangpur' },
    { value: 'Sylhet', label: 'Sylhet' },
];

const DEFAULT_CITIES = [
    // Dhaka
    { value: 'dhaka', label: 'Dhaka', division: 'Dhaka' },
    { value: 'gazipur', label: 'Gazipur', division: 'Dhaka' },
    { value: 'narayanganj', label: 'Narayanganj', division: 'Dhaka' },
    { value: 'tangail', label: 'Tangail', division: 'Dhaka' },
    { value: 'narsingdi', label: 'Narsingdi', division: 'Dhaka' },
    { value: 'munshiganj', label: 'Munshiganj', division: 'Dhaka' },
    { value: 'manikganj', label: 'Manikganj', division: 'Dhaka' },
    { value: 'kishoreganj', label: 'Kishoreganj', division: 'Dhaka' },
    { value: 'faridpur', label: 'Faridpur', division: 'Dhaka' },
    { value: 'gopalganj', label: 'Gopalganj', division: 'Dhaka' },
    { value: 'madaripur', label: 'Madaripur', division: 'Dhaka' },
    { value: 'rajbari', label: 'Rajbari', division: 'Dhaka' },
    { value: 'shariatpur', label: 'Shariatpur', division: 'Dhaka' },
    // Chattogram
    { value: 'chattogram', label: 'Chattogram', division: 'Chattogram' },
    { value: 'coxs_bazar', label: "Cox's Bazar", division: 'Chattogram' },
    { value: 'comilla', label: 'Comilla', division: 'Chattogram' },
    { value: 'feni', label: 'Feni', division: 'Chattogram' },
    { value: 'brahmanbaria', label: 'Brahmanbaria', division: 'Chattogram' },
    { value: 'noakhali', label: 'Noakhali', division: 'Chattogram' },
    { value: 'chandpur', label: 'Chandpur', division: 'Chattogram' },
    { value: 'lakshmipur', label: 'Lakshmipur', division: 'Chattogram' },
    { value: 'bandarban', label: 'Bandarban', division: 'Chattogram' },
    { value: 'rangamati', label: 'Rangamati', division: 'Chattogram' },
    { value: 'khagrachhari', label: 'Khagrachhari', division: 'Chattogram' },
    // Rajshahi
    { value: 'rajshahi', label: 'Rajshahi', division: 'Rajshahi' },
    { value: 'bogura', label: 'Bogura', division: 'Rajshahi' },
    { value: 'pabna', label: 'Pabna', division: 'Rajshahi' },
    { value: 'sirajganj', label: 'Sirajganj', division: 'Rajshahi' },
    { value: 'naogaon', label: 'Naogaon', division: 'Rajshahi' },
    { value: 'natore', label: 'Natore', division: 'Rajshahi' },
    { value: 'chapai_nawabganj', label: 'Chapai Nawabganj', division: 'Rajshahi' },
    { value: 'joypurhat', label: 'Joypurhat', division: 'Rajshahi' },
    // Khulna
    { value: 'khulna', label: 'Khulna', division: 'Khulna' },
    { value: 'jashore', label: 'Jashore', division: 'Khulna' },
    { value: 'kushtia', label: 'Kushtia', division: 'Khulna' },
    { value: 'jhenaidah', label: 'Jhenaidah', division: 'Khulna' },
    { value: 'satkhira', label: 'Satkhira', division: 'Khulna' },
    { value: 'bagerhat', label: 'Bagerhat', division: 'Khulna' },
    { value: 'chuadanga', label: 'Chuadanga', division: 'Khulna' },
    { value: 'magura', label: 'Magura', division: 'Khulna' },
    { value: 'meherpur', label: 'Meherpur', division: 'Khulna' },
    { value: 'narail', label: 'Narail', division: 'Khulna' },
    // Barishal
    { value: 'barishal', label: 'Barishal', division: 'Barishal' },
    { value: 'patuakhali', label: 'Patuakhali', division: 'Barishal' },
    { value: 'bhola', label: 'Bhola', division: 'Barishal' },
    { value: 'pirojpur', label: 'Pirojpur', division: 'Barishal' },
    { value: 'barguna', label: 'Barguna', division: 'Barishal' },
    { value: 'jhalokati', label: 'Jhalokati', division: 'Barishal' },
    // Sylhet
    { value: 'sylhet', label: 'Sylhet', division: 'Sylhet' },
    { value: 'moulvibazar', label: 'Moulvibazar', division: 'Sylhet' },
    { value: 'habiganj', label: 'Habiganj', division: 'Sylhet' },
    { value: 'sunamganj', label: 'Sunamganj', division: 'Sylhet' },
    // Rangpur
    { value: 'rangpur', label: 'Rangpur', division: 'Rangpur' },
    { value: 'dinajpur', label: 'Dinajpur', division: 'Rangpur' },
    { value: 'gaibandha', label: 'Gaibandha', division: 'Rangpur' },
    { value: 'kurigram', label: 'Kurigram', division: 'Rangpur' },
    { value: 'lalmonirhat', label: 'Lalmonirhat', division: 'Rangpur' },
    { value: 'nilphamari', label: 'Nilphamari', division: 'Rangpur' },
    { value: 'panchagarh', label: 'Panchagarh', division: 'Rangpur' },
    { value: 'thakurgaon', label: 'Thakurgaon', division: 'Rangpur' },
    // Mymensingh
    { value: 'mymensingh', label: 'Mymensingh', division: 'Mymensingh' },
    { value: 'jamalpur', label: 'Jamalpur', division: 'Mymensingh' },
    { value: 'netrakona', label: 'Netrakona', division: 'Mymensingh' },
    { value: 'sherpur', label: 'Sherpur', division: 'Mymensingh' },
];

const AddressesSection = ({
    addresses: init = [],
    divisions = DEFAULT_DIVISIONS,
    cities = DEFAULT_CITIES
}) => {
    const {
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
    } = useAddress();

    const filteredCities = useMemo(() => {
        if (!addressFormData?.state_province) return cities;
        const match = cities.filter(
            (c) => c.division.toLowerCase() === addressFormData.state_province.toLowerCase()
        );
        return match.length > 0 ? match : cities;
    }, [cities, addressFormData?.state_province]);

    const handleDivisionChange = (divisionValue) => {
        const matchingCities = cities.filter(
            (c) => c.division.toLowerCase() === divisionValue.toLowerCase()
        );
        const firstCity = matchingCities[0]?.value || 'dhaka';
        setAddressFormData((prev) => ({
            ...prev,
            state_province: divisionValue,
            city: firstCity
        }));
    };

    const handleCityChange = (cityValue) => {
        const foundCity = cities.find((c) => c.value.toLowerCase() === cityValue.toLowerCase());
        setAddressFormData((prev) => ({
            ...prev,
            city: cityValue,
            state_province: foundCity?.division || prev.state_province
        }));
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 dark:text-white">Saved Addresses</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your delivery destinations in Bangladesh.</p>
                    </div>
                    <button
                        onClick={openAddAddressModal}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Add Address
                    </button>
                </div>

                {addresses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {addresses.map((addr) => (
                            <div
                                key={addr.id}
                                className={`p-5 rounded-2xl border flex flex-col justify-between transition shadow-sm ${
                                    addr.is_default
                                        ? 'bg-indigo-50/60 dark:bg-indigo-600/10 border-indigo-200 dark:border-indigo-500/50'
                                        : 'bg-white dark:bg-[#131B35] border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                                }`}
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                            {addr.address_type || 'Shipping'}
                                        </span>
                                        {addr.is_default && (
                                            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 px-2 py-0.5 rounded-md font-bold uppercase">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{addr.address_line}</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 capitalize">{addr.city}, {addr.state_province} {addr.zip_code}</p>
                                    <p className="text-[11px] text-slate-500 font-mono">📞 {addr.phone}</p>
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 mt-4 flex items-center justify-between">
                                    {!addr.is_default ? (
                                        <button
                                            onClick={() => handleSetDefaultAddress(addr.id)}
                                            className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold transition cursor-pointer"
                                        >
                                            Set as Default
                                        </button>
                                    ) : (
                                        <span className="text-[11px] text-slate-400 dark:text-slate-500">Primary Address</span>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => openEditAddressModal(addr)}
                                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                                            title="Edit"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteAddress(addr.id)}
                                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-12 text-center space-y-4">
                        <MapPin className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">No saved addresses</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Add your delivery address in Bangladesh to speed up checkout.</p>
                        <button
                            onClick={openAddAddressModal}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                            <Plus className="w-4 h-4" /> Add Your First Address
                        </button>
                    </div>
                )}
            </div>

            {/* Address Modal with Native Select Enums */}
            {isAddressModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-md">
                    <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
                        <button
                            onClick={() => setIsAddressModalOpen(false)}
                            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">
                            {editingAddress ? 'Edit Address' : 'New Address (Bangladesh)'}
                        </h3>

                        {addressFormError && (
                            <div className="mb-4 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                {addressFormError}
                            </div>
                        )}

                        <form onSubmit={handleSaveAddress} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                    Street Address / House / Road / Area <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={addressFormData.address_line}
                                    onChange={(e) => setAddressFormData({ ...addressFormData, address_line: e.target.value })}
                                    placeholder="e.g. House 42, Road 11, Banani"
                                    className="w-full bg-white dark:bg-[#0E1427] border border-slate-300 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        Division (State) <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={addressFormData.state_province}
                                        onChange={(e) => handleDivisionChange(e.target.value)}
                                        className="w-full bg-white dark:bg-[#0E1427] border border-slate-300 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                                    >
                                        <option value="" disabled>Select Division</option>
                                        {divisions.map((div) => (
                                            <option key={div.value} value={div.value} className="bg-white dark:bg-[#131B35] text-slate-900 dark:text-white">
                                                {div.label || div.value}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        City / District <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={addressFormData.city}
                                        onChange={(e) => handleCityChange(e.target.value)}
                                        className="w-full bg-white dark:bg-[#0E1427] border border-slate-300 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                                    >
                                        <option value="" disabled>Select City</option>
                                        {filteredCities.map((city) => (
                                            <option key={city.value} value={city.value} className="bg-white dark:bg-[#131B35] text-slate-900 dark:text-white">
                                                {city.label || city.value}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Postal Code</label>
                                    <input
                                        type="text"
                                        value={addressFormData.zip_code}
                                        onChange={(e) => setAddressFormData({ ...addressFormData, zip_code: e.target.value })}
                                        placeholder="e.g. 1205"
                                        className="w-full bg-white dark:bg-[#0E1427] border border-slate-300 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        Phone <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={addressFormData.phone}
                                        onChange={(e) => setAddressFormData({ ...addressFormData, phone: e.target.value })}
                                        placeholder="e.g. +880 1712-345678"
                                        className="w-full bg-white dark:bg-[#0E1427] border border-slate-300 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={addressFormData.is_default}
                                    onChange={(e) => setAddressFormData({ ...addressFormData, is_default: e.target.checked })}
                                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E1427] text-indigo-600 focus:ring-0"
                                />
                                <span>Set as default address</span>
                            </label>

                            <div className="pt-2 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddressModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingAddress}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-600/20"
                                >
                                    {isSavingAddress && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    <span>Save Address</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

AddressesSection.layout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default AddressesSection;
