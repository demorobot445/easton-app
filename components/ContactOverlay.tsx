import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Link from "next/link";
import { Contact } from "@/types/payload-types";
import { getMediaUrl } from "@/utils/getMediaUrl";

type Props = {
  setActiveInfo: React.Dispatch<React.SetStateAction<boolean>>;
  activeInfo: boolean;
};

const ContactOverlay: React.FC<Props> = ({ activeInfo, setActiveInfo }) => {
  const container = useRef<HTMLDivElement>(null);
  const [contactData, setContactData] = useState<Contact>();

  const fetchContact = async () => {
    const contactResponse = await fetch("/payload/api/globals/contact?depth=2");

    const contactResult: Contact = await contactResponse.json();

    setContactData(contactResult);
  };

  useEffect(() => {
    fetchContact();
  }, []);

  const handleClose = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation();
    setActiveInfo(false);
  };

  useGSAP(
    () => {
      if (!contactData) return;

      if (!activeInfo) {
        gsap.timeline({ delay: 0.5 }).set(".text", { opacity: 0 });
      } else {
        gsap.timeline({ delay: 0.5 }).to(".text", { opacity: 1, stagger: 0.2 });
      }
    },
    { scope: container, dependencies: [activeInfo, contactData] },
  );

  if (!contactData) return;

  return (
    <div
      ref={container}
      data-lenis-prevent
      data-active={activeInfo}
      className="hidden-scrollbar pointer-events-none fixed inset-0 z-50 grid h-full w-full grid-cols-4 grid-rows-[20px_1fr] overflow-auto bg-black/40 p-5 text-white opacity-0 backdrop-blur-md transition-opacity duration-500 data-[active='true']:pointer-events-auto data-[active='true']:opacity-100"
    >
      {/* Header / Close Button */}
      <div className="col-span-4 flex items-start justify-end">
        <button
          onClick={handleClose}
          // onTouchEnd={handleClose}
          className="flex h-7 cursor-pointer items-center justify-center text-xs tracking-wide uppercase transition-opacity hover:opacity-70 lg:text-base"
        >
          <span className="mt-0.5 leading-none">Close</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="size-6 lg:size-8"
          >
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
          </svg>
        </button>
      </div>

      {/* Intro Text */}
      <div className="col-span-4 flex flex-col items-center justify-center gap-10 text-2xl md:pt-8">
        <div className="grid gap-20 md:grid-cols-4">
          <div className="order-2 flex flex-col gap-10 md:order-1 md:col-span-4">
            <div className="flex flex-col items-center justify-center gap-3.5 text-sm">
              <span className="text font-medium">
                {contactData.firstAgency.label}
              </span>
              <Link
                className="text font-medium hover:underline"
                href={`mailto:${contactData.firstAgency.email}`}
              >
                {contactData.firstAgency.email}
              </Link>
              <span className="text mt-6 font-medium">
                {contactData.secondAgency.label}
              </span>
              <span className="text font-medium">
                {contactData.secondAgency.tagline}
              </span>
              <Link
                className="text font-medium hover:underline"
                href={`mailto:${contactData.secondAgency.email}`}
              >
                {contactData.secondAgency.email}
              </Link>
              <Link
                className="text font-medium hover:underline"
                href={`tel:${contactData.secondAgency.phone}`}
              >
                {contactData.secondAgency.phone}
              </Link>
              {contactData.secondAgency.instagramLabel && (
                <Link
                  className="text mt-6 font-medium hover:underline"
                  target="_blank"
                  href={
                    contactData.secondAgency.instagramLink ??
                    "https://google.com"
                  }
                >
                  {contactData.secondAgency.instagramLabel}
                </Link>
              )}
              {contactData.secondAgency.location && (
                <span className="text font-medium">
                  {contactData.secondAgency.location}
                </span>
              )}
              <Link
                className="text font-medium hover:underline"
                href={`mailto:${contactData.secondAgency.email}`}
              >
                {contactData.secondAgency.requestButton}
              </Link>
              <DownloadLink
                url={getMediaUrl(contactData.secondAgency.pdf)}
                filename="easton-schirra-deck.pdf"
                label={contactData.secondAgency.pdfLabel}
              />

              <Link
                target="_blank"
                href="https://marsblack.studio"
                className="text mt-6 font-medium"
              >
                Designed and Developed by marsblack.studio
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactOverlay;

const handleDownload = async (
  url: string,
  filename: string,
  setIsDownloading: (v: boolean) => void,
) => {
  try {
    setIsDownloading(true);
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch file");
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    console.error("Download failed", err);
  } finally {
    setIsDownloading(false);
  }
};

export function DownloadLink({
  url,
  filename,
  label,
}: {
  url: string;
  filename: string;
  label: string;
}) {
  const [isDownloading, setIsDownloading] = useState(false);

  return (
    <button
      type="button"
      disabled={isDownloading}
      className="text mt-6 inline-flex cursor-pointer items-center gap-2 border-b-2 border-white font-medium disabled:cursor-default"
      onClick={() => handleDownload(url, filename, setIsDownloading)}
    >
      {isDownloading ? "Downloading..." : label}
    </button>
  );
}
