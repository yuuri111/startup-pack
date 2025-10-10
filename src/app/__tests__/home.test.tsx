import React from "react";
import { renderToString } from "react-dom/server";
import Home from "../page";

describe("Home", () => {
  it("renders landing content", () => {
    const html = renderToString(<Home />);
    expect(html).toMatch(/Get started/i);
  });
});
