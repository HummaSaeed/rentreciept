export type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  business_name: string | null;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PropertyRow = {
  id: string;
  landlord_id: string;
  property_name: string;
  property_type: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

export type UnitRow = {
  id: string;
  landlord_id: string;
  property_id: string;
  unit_number: string;
  bedrooms: number | null;
  bathrooms: number | null;
  monthly_rent: number;
  rent_due_day: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export type TenantRow = {
  id: string;
  landlord_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

export type LeaseRow = {
  id: string;
  landlord_id: string;
  property_id: string;
  unit_id: string;
  tenant_id: string;
  lease_start_date: string;
  lease_end_date: string | null;
  monthly_rent: number;
  security_deposit: number;
  rent_due_day: number;
  status: string;
  created_at: string;
  updated_at: string;
};

type TableDefinition<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDefinition<
        ProfileRow,
        Pick<ProfileRow, "id"> &
          Partial<Omit<ProfileRow, "id" | "created_at" | "updated_at">>
      >;
      properties: TableDefinition<
        PropertyRow,
        Pick<
          PropertyRow,
          | "landlord_id"
          | "property_name"
          | "property_type"
          | "address_line_1"
          | "city"
          | "state"
          | "zip_code"
        > &
          Partial<
            Omit<
              PropertyRow,
              | "id"
              | "landlord_id"
              | "property_name"
              | "property_type"
              | "address_line_1"
              | "city"
              | "state"
              | "zip_code"
              | "created_at"
              | "updated_at"
            >
          >
      >;
      units: TableDefinition<
        UnitRow,
        Pick<
          UnitRow,
          | "landlord_id"
          | "property_id"
          | "unit_number"
          | "monthly_rent"
        > &
          Partial<
            Omit<
              UnitRow,
              | "id"
              | "landlord_id"
              | "property_id"
              | "unit_number"
              | "monthly_rent"
              | "created_at"
              | "updated_at"
            >
          >
      >;
      tenants: TableDefinition<
        TenantRow,
        Pick<TenantRow, "landlord_id" | "full_name"> &
          Partial<
            Omit<
              TenantRow,
              "id" | "landlord_id" | "full_name" | "created_at" | "updated_at"
            >
          >
      >;
      leases: TableDefinition<
        LeaseRow,
        Pick<
          LeaseRow,
          | "landlord_id"
          | "property_id"
          | "unit_id"
          | "tenant_id"
          | "lease_start_date"
          | "monthly_rent"
        > &
          Partial<
            Omit<
              LeaseRow,
              | "id"
              | "landlord_id"
              | "property_id"
              | "unit_id"
              | "tenant_id"
              | "lease_start_date"
              | "monthly_rent"
              | "created_at"
              | "updated_at"
            >
          >
      >;
    };
    Views: Record<string, never>;
    Functions: {
      complete_landlord_onboarding: {
        Args: {
          p_full_name: string;
          p_business_name: string | null;
          p_phone: string | null;
          p_property_name: string;
          p_property_type: string;
          p_address_line_1: string;
          p_address_line_2: string | null;
          p_city: string;
          p_state: string;
          p_zip_code: string;
          p_country: string;
          p_unit_number: string;
          p_bedrooms: number | null;
          p_bathrooms: number | null;
          p_monthly_rent: number;
          p_rent_due_day: number;
        };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
