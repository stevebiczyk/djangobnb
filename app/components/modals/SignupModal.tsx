"use client";

import useSignupModal from "@/app/hooks/useSignupModal";
import AccountForm from "./AccountForm";
import Modal from "./Modal";

export default function SignupModal() {
  const dialog = useSignupModal();
  return <Modal label="Create your account" isOpen={dialog.isOpen}
    closeModal={dialog.closeModal} content={<AccountForm initial="register" />} />;
}
