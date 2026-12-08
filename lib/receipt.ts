export type PaymentStatus = "Paid in Full" | "Partial Payment";
export type PaymentMethod =
  | "Cash"
  | "Check"
  | "Bank Transfer"
  | "Money Order"
  | "Online Payment"
  | "Other";

export type ReceiptData = {
  landlordName: string;
  businessName: string;
  landlordPhone: string;
  landlordEmail: string;
  landlordAddress: string;
  landlordLogo: string;
  authorizedBy: string;
  tenantName: string;
  additionalTenantName: string;
  propertyAddress: string;
  unitNumber: string;
  city: string;
  state: string;
  zipCode: string;
  receiptNumber: string;
  paymentDate: string;
  rentPeriodStart: string;
  rentPeriodEnd: string;
  paymentStatus: PaymentStatus;
  totalRentDue: string;
  amountReceived: string;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  notes: string;
};

export const US_STATES = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"],
  ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
  ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
  ["VT", "Virginia"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"], ["DC", "District of Columbia"],
] as const;

export const defaultReceipt: ReceiptData = {
  landlordName: "",
  businessName: "",
  landlordPhone: "",
  landlordEmail: "",
  landlordAddress: "",
  landlordLogo: "",
  authorizedBy: "",
  tenantName: "",
  additionalTenantName: "",
  propertyAddress: "",
  unitNumber: "",
  city: "",
  state: "",
  zipCode: "",
  receiptNumber: "RR-0001",
  paymentDate: "",
  rentPeriodStart: "",
  rentPeriodEnd: "",
  paymentStatus: "Paid in Full",
  totalRentDue: "",
  amountReceived: "",
  paymentMethod: "Bank Transfer",
  referenceNumber: "",
  notes: "",
};
