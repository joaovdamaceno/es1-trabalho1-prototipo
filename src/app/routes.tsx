import { Navigate, createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Products } from "./pages/Products";
import { Recipes } from "./pages/Recipes";
import { Ingredients } from "./pages/Ingredients";
import { Purchases } from "./pages/Purchases";
import { Suppliers } from "./pages/Suppliers";
import { Customers } from "./pages/Customers";
import { Sales } from "./pages/Sales";
import { Production } from "./pages/Production";
import { Losses } from "./pages/Losses";
import { LossTypes } from "./pages/LossTypes";
import { IngredientCalculator } from "./pages/IngredientCalculator";
import { Reports } from "./pages/Reports";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        path: "/products",
        element: <Products />,
      },
      {
        path: "/recipes",
        element: <Recipes />,
      },
      {
        path: "/ingredients",
        element: <Ingredients />,
      },
      {
        path: "/purchases",
        element: <Purchases />,
      },
      {
        path: "/suppliers",
        element: <Suppliers />,
      },
      {
        path: "/customers",
        element: <Customers />,
      },
      {
        path: "/sales",
        element: <Sales />,
      },
      {
        path: "/production",
        element: <Production />,
      },
      {
        path: "/losses",
        element: <Losses />,
      },
      {
        path: "/loss-types",
        element: <LossTypes />,
      },
      {
        path: "/ingredient-calculator",
        element: <IngredientCalculator />,
      },
      {
        path: "/reports",
        element: <Reports />,
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
