"use client";

import useLoginModal from "@/app/hooks/useLoginModal";
import AccountForm from "./AccountForm";
import Modal from "./Modal";

export default function LoginModal() {
  const dialog = useLoginModal();
  return <Modal label="Login" isOpen={dialog.isOpen}
    closeModal={dialog.closeModal} content={<AccountForm initial="login" />} />;
}
