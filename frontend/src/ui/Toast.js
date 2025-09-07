import React from "react";
import { Toaster } from "react-hot-toast";

/**
 * A reusable Toaster component with consistent styling
 * To use:
 * 1. Import this component at the root level of your component
 * 2. Import toast from 'react-hot-toast' where you need to trigger notifications
 * 3. Use toast.success(), toast.error() etc. to show notifications
 */
const Toast = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: "#FFFFFF",
          color: "#333333",
          border: "1px solid #E2E8F0",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        },
        success: {
          style: {
            border: "1px solid #C6F6D5",
            color: "#2F855A",
          },
          iconTheme: {
            primary: "#2F855A",
            secondary: "#FFFFFF",
          },
        },
        error: {
          style: {
            border: "1px solid #FED7D7",
            color: "#E53E3E",
          },
          iconTheme: {
            primary: "#E53E3E",
            secondary: "#FFFFFF",
          },
        },
      }}
    />
  );
};

export default Toast;
