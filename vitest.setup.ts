import "@testing-library/jest-dom";
import React from "react";

// Ensure React is available on global for components using classic JSX assumptions
(globalThis as any).React = React;
