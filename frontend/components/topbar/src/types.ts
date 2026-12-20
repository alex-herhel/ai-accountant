export type TopbarProps = {
  /** Empty until the signed-in user is loaded. */
  email?: string;
  onSignOut: () => void;
};
