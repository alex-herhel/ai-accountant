export type NavigationLink = {
  label: string;
  href: string;
};

export type SidebarProps = {
  homeHref: string;
  links: readonly NavigationLink[];
  activeHref?: string;
};
