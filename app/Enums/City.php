<?php

namespace App\Enums;

enum City: string
{
    // Barishal Division
    // case Barguna = 'barguna';
    // case Barishal = 'barishal';
    // case Bhola = 'bhola';
    // case Jhalokati = 'jhalokati';
    // case Patuakhali = 'patuakhali';
    // case Pirojpur = 'pirojpur';

    // // Chattogram Division
    // case Bandarban = 'bandarban';
    // case Brahmanbaria = 'brahmanbaria';
    // case Chandpur = 'chandpur';
    // case Chattogram = 'chattogram';
    // case Comilla = 'comilla';
    // case CoxsBazar = 'coxs_bazar';
    // case Feni = 'feni';
    // case Khagrachhari = 'khagrachhari';
    // case Lakshmipur = 'lakshmipur';
    // case Noakhali = 'noakhali';
    // case Rangamati = 'rangamati';

    // // Dhaka Division
    // case Dhaka = 'dhaka';
    // case Faridpur = 'faridpur';
    // case Gazipur = 'gazipur';
    // case Gopalganj = 'gopalganj';
    // case Kishoreganj = 'kishoreganj';
    // case Madaripur = 'madaripur';
    // case Manikganj = 'manikganj';
    // case Munshiganj = 'munshiganj';
    // case Narayanganj = 'narayanganj';
    // case Narsingdi = 'narsingdi';
    // case Rajbari = 'rajbari';
    // case Shariatpur = 'shariatpur';
    // case Tangail = 'tangail';

    // // Khulna Division
    // case Bagerhat = 'bagerhat';
    // case Chuadanga = 'chuadanga';
    // case Jashore = 'jashore';
    // case Jhenaidah = 'jhenaidah';
    // case Khulna = 'khulna';
    // case Kushtia = 'kushtia';
    // case Magura = 'magura';
    // case Meherpur = 'meherpur';
    // case Narail = 'narail';
    // case Satkhira = 'satkhira';

    // // Mymensingh Division
    // case Jamalpur = 'jamalpur';
    // case Mymensingh = 'mymensingh';
    // case Netrakona = 'netrakona';
    // case Sherpur = 'sherpur';

    // // Rajshahi Division
    // case Bogura = 'bogura';
    // case Joypurhat = 'joypurhat';
    // case Naogaon = 'naogaon';
    // case Natore = 'natore';
    // case ChapaiNawabganj = 'chapai_nawabganj';
    // case Pabna = 'pabna';
    // case Rajshahi = 'rajshahi';
    // case Sirajganj = 'sirajganj';

    // // Rangpur Division
    // case Dinajpur = 'dinajpur';
    // case Gaibandha = 'gaibandha';
    // case Kurigram = 'kurigram';
    // case Lalmonirhat = 'lalmonirhat';
    // case Nilphamari = 'nilphamari';
    // case Panchagarh = 'panchagarh';
    // case Rangpur = 'rangpur';
    // case Thakurgaon = 'thakurgaon';

    // // Sylhet Division
    // case Habiganj = 'habiganj';
    // case Moulvibazar = 'moulvibazar';
    // case Sunamganj = 'sunamganj';
    // case Sylhet = 'sylhet';

    /**
     * Optional utility method to get user-friendly titles
     */
    public function label(): string
    {
        // return match($this) {
        //     self::CoxsBazar => "Cox's Bazar",
        //     self::ChapaiNawabganj => 'Chapai Nawabganj',
        //     default => ucfirst($this->value),
        // };
        return "";
    }

    // public function division(): Division
    // {
    //     return match($this) {
    //         self::Barguna, self::Barishal, self::Bhola, self::Jhalokati, self::Patuakhali, self::Pirojpur
    //             => Division::Barishal,
    //         self::Bandarban, self::Brahmanbaria, self::Chandpur, self::Chattogram, self::Comilla,
    //         self::CoxsBazar, self::Feni, self::Khagrachhari, self::Lakshmipur, self::Noakhali, self::Rangamati
    //             => Division::Chattogram,
    //         self::Dhaka, self::Faridpur, self::Gazipur, self::Gopalganj, self::Kishoreganj, self::Madaripur,
    //         self::Manikganj, self::Munshiganj, self::Narayanganj, self::Narsingdi, self::Rajbari,
    //         self::Shariatpur, self::Tangail
    //             => Division::Dhaka,
    //         self::Bagerhat, self::Chuadanga, self::Jashore, self::Jhenaidah, self::Khulna, self::Kushtia,
    //         self::Magura, self::Meherpur, self::Narail, self::Satkhira
    //             => Division::Khulna,
    //         self::Jamalpur, self::Mymensingh, self::Netrakona, self::Sherpur
    //             => Division::Mymensingh,
    //         self::Bogura, self::Joypurhat, self::Naogaon, self::Natore, self::ChapaiNawabganj, self::Pabna,
    //         self::Rajshahi, self::Sirajganj
    //             => Division::Rajshahi,
    //         self::Dinajpur, self::Gaibandha, self::Kurigram, self::Lalmonirhat, self::Nilphamari,
    //         self::Panchagarh, self::Rangpur, self::Thakurgaon
    //             => Division::Rangpur,
    //         self::Habiganj, self::Moulvibazar, self::Sunamganj, self::Sylhet
    //             => Division::Sylhet,
    //     };
    // }

    // public function shippingZone(): ShippingZone
    // {
    //     return $this === self::Dhaka ? ShippingZone::InsideDhaka : ShippingZone::OutsideDhaka;
    // }

    public static function fromLocation(?string $name): ?self
    {
        if (empty($name)) return null;
        $clean = str_replace([' ', '_', '-'], '', strtolower($name));
        foreach (self::cases() as $case) {
            $caseClean = str_replace([' ', '_', '-'], '', strtolower($case->value));
            $nameClean = str_replace([' ', '_', '-'], '', strtolower($case->name));
            if ($caseClean === $clean || $nameClean === $clean) {
                return $case;
            }
        }
        return null;
    }

    public static function values(): array
    {
        // return [
        //     self::Barguna->value,
        //      self::Barguna->value,
        //      self::Barishal->value,
        //      self::Bhola->value,
        //      self::Jhalokati->value,
        //      self::Patuakhali->value,
        //      self::Pirojpur->value,
        //      self::Bandarban->value,
        //      self::Brahmanbaria->value,
        //      self::Chandpur->value,
        //      self::Chattogram->value,
        //      self::Comilla->value,
        //      self::CoxsBazar->value,
        //      self::Feni->value,
        //      self::Khagrachhari->value,
        //      self::Lakshmipur->value,
        //      self::Noakhali->value,
        //      self::Rangamati->value,
        //      self::Dhaka->value,
        //      self::Faridpur->value,
        //      self::Gazipur->value,
        //      self::Gopalganj->value,
        //      self::Kishoreganj->value,
        //      self::Madaripur->value,
        //      self::Manikganj->value,
        //      self::Munshiganj->value,
        //      self::Narayanganj->value,
        //      self::Narsingdi->value,
        //      self::Rajbari->value,
        //      self::Shariatpur->value,
        //      self::Tangail->value,
        //      self::Bagerhat->value,
        //      self::Chuadanga->value,
        //      self::Jashore->value,
        //      self::Jhenaidah->value,
        //      self::Khulna->value,
        //      self::Kushtia->value,
        //      self::Magura->value,
        //      self::Meherpur->value,
        //      self::Narail->value,
        //      self::Satkhira->value,
        //      self::Jamalpur->value,
        //      self::Mymensingh->value,
        //      self::Netrakona->value,
        //      self::Sherpur->value,
        //      self::Bogura->value,
        //      self::Joypurhat->value,
        //      self::Naogaon->value,
        //      self::Natore->value,
        //      self::ChapaiNawabganj->value,
        //      self::Pabna->value,
        //      self::Rajshahi->value,
        //      self::Sirajganj->value,
        //      self::Dinajpur->value,
        //      self::Gaibandha->value,
        //      self::Kurigram->value,
        //      self::Lalmonirhat->value,
        //      self::Nilphamari->value,
        //      self::Panchagarh->value,
        //      self::Rangpur->value,
        //      self::Thakurgaon->value,
        //      self::Habiganj->value,
        //      self::Moulvibazar->value,
        //      self::Sunamganj->value,
        //      self::Sylhet->value
        // ];

        return [];
    }

    public static function options(): array
    {
        return array_map(fn($case) => [
            'value' => $case->value,
            'label' => $case->name
        ], self::cases());
    }
}
