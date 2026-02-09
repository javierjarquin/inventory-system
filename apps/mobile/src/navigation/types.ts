export type RootStackParamList = {
  Login: undefined;
  Tabs: undefined;
  ProductMovements: {
    productId: string;
    productName: string;
  };
  CreateProduct: undefined;
  CreateMovement: undefined;
  CreateRental: undefined;
  IncomeReport: undefined;
  PackagesManagement: undefined;
  PackageForm: {
    package?: import('../api/types').Package;
  };
};

export type TabParamList = {
  Dashboard: undefined;
  Stock: undefined;
  RentalsPanel: undefined;
};
