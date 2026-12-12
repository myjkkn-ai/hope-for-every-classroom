export const donationFunds = ["grants", "stationery"] as const;

export type DonationFund = (typeof donationFunds)[number];

export const donationFundDetails: Record<DonationFund, { title: string; description: string }> = {
  grants: {
    title: "Student grants",
    description: "Help cover small education costs such as exam fees, travel, and learning essentials.",
  },
  stationery: {
    title: "Books & stationery",
    description: "Put notebooks, pens, maths sets, textbooks, and reference books in students’ hands.",
  },
};

export const donationAmounts = [500, 1000, 2500, 5000] as const;
export const minimumDonationAmount = 100;