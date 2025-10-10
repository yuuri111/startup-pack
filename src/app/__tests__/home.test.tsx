import React from "react";
import { render, screen } from "@testing-library/react";
import Home from "../page";

describe("Home", () => {
  it("renders landing content", () => {
    render(<Home />);
    expect(screen.getByText(/Get started/i)).toBeInTheDocument();
  });
});
