import { cache } from "react";
import { sheetsConfigured } from "./sheets/client";
import { jsonRepo } from "./repo-json";
import { sheetsRepo } from "./repo-sheets";

const baseRepo = sheetsConfigured ? sheetsRepo : jsonRepo;

// Wrapped in React's `cache()` so multiple independent components in the
// same request (e.g. the Header and Footer both asking for categories/
// company) share a single underlying fetch instead of hitting Google Sheets
// once per call. `createInquiry` is the only write in the app -- the public
// inquiry form -- and always runs for real, uncached.
export const repo = {
  ...baseRepo,
  getProducts: cache(baseRepo.getProducts),
  getCategories: cache(baseRepo.getCategories),
  getCertificates: cache(baseRepo.getCertificates),
  getEvents: cache(baseRepo.getEvents),
  getPages: cache(baseRepo.getPages),
  getPage: cache(baseRepo.getPage),
  getCompany: cache(baseRepo.getCompany),
  getInquiries: cache(baseRepo.getInquiries),
  getSiteMedia: cache(baseRepo.getSiteMedia),
};

export const usingLiveSheets = sheetsConfigured;
