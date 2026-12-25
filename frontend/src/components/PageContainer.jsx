import React from "react";

/**
 * Shared section container enforcing consistent max-width, horizontal padding,
 * vertical spacing, sticky-navbar scroll offset, and desktop min-height.
 */
const PageContainer = ({
  as: Tag = "section",
  id,
  fullHeight = true,
  hero = false,
  className = "",
  children,
}) => {
  const heightClass = hero
    ? "lg:min-h-[calc(100vh-5rem)]"
    : fullHeight
      ? "lg:min-h-screen"
      : "";

  return (
    <Tag
      id={id}
      className={`mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8 md:py-24 ${heightClass} ${className}`}
    >
      {children}
    </Tag>
  );
};

export default PageContainer;
