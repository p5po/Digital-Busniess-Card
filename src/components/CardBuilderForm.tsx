import React, { useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Crop,
  Globe,
  Mail,
  Phone,
  RotateCcw,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import type {
  AvatarShape,
  BusinessCardData,
  CardThemeId,
  CustomColors,
  Language,
  SocialLinks,
  ValidationErrors,
} from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import {
  CARD_THEME_ORDER,
  CARD_THEME_PRESETS,
  DEFAULT_PAGE_BACKGROUND,
  PAGE_BACKGROUND_SWATCHES,
  QUICK_COLOR_SWATCHES,
  resolveCardColors,
  resolvePageBackground,
} from '../lib/themes';
import { normalizeHex } from '../lib/colors';
import { compressLogoImage, readFileAsDataUrl } from '../lib/image';
import { InstagramIcon, LinkedInIcon, WhatsAppIcon, XIcon } from './SocialIcons';
import { ImageCropModal } from './ImageCropModal';

interface CardBuilderFormProps {
  card: BusinessCardData;
  lang: Language;
  errors: ValidationErrors;
  showValidationBanner: boolean;
  onChange: (updater: (prev: BusinessCardData) => BusinessCardData) => void;
}

type ColorSlot = keyof CustomColors;

export const CardBuilderForm: React.FC<CardBuilderFormProps> = ({
  card,
  lang,
  errors,
  showValidationBanner,
  onChange,
}) => {
  const t = TRANSLATIONS[lang];
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [rawPhotoForCrop, setRawPhotoForCrop] = useState<string>('');
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [activeColorSlot, setActiveColorSlot] = useState<ColorSlot>('primary');

  const resolvedColors = resolveCardColors(card);
  const resolvedPageBg = resolvePageBackground(card);
  const hasCustomPageBg = Boolean(card.pageBackground);
  const hasCustomColors = Boolean(
    card.customColors &&
      (card.customColors.primary || card.customColors.secondary || card.customColors.accent),
  );

  const updateField = <K extends keyof BusinessCardData>(
    key: K,
    value: BusinessCardData[K],
  ) => {
    onChange((prev) => ({
      ...prev,
      [key]: value,
      updatedAt: Date.now(),
    }));
  };

  const updateSocial = (key: keyof SocialLinks, value: string) => {
    onChange((prev) => ({
      ...prev,
      socials: {
        ...prev.socials,
        [key]: value,
      },
      updatedAt: Date.now(),
    }));
  };

  const selectPresetTheme = (themeId: CardThemeId) => {
    onChange((prev) => ({
      ...prev,
      theme: themeId,
      customColors: undefined,
      updatedAt: Date.now(),
    }));
  };

  const setCustomColor = (slot: ColorSlot, hexValue: string) => {
    const normalized = normalizeHex(hexValue, resolvedColors[slot]);
    onChange((prev) => ({
      ...prev,
      customColors: {
        ...(prev.customColors ?? {}),
        [slot]: normalized,
      },
      updatedAt: Date.now(),
    }));
  };

  const clearCustomColorSlot = (slot: ColorSlot) => {
    onChange((prev) => {
      if (!prev.customColors) return prev;
      const nextCustom: CustomColors = { ...prev.customColors };
      delete nextCustom[slot];
      const hasAny = Boolean(nextCustom.primary || nextCustom.secondary || nextCustom.accent);
      return {
        ...prev,
        customColors: hasAny ? nextCustom : undefined,
        updatedAt: Date.now(),
      };
    });
  };

  const resetAllCustomColors = () => {
    onChange((prev) => ({
      ...prev,
      customColors: undefined,
      updatedAt: Date.now(),
    }));
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const raw = await readFileAsDataUrl(file);
    setRawPhotoForCrop(raw);
    setCropModalOpen(true);
  };

  const handleLogoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressed = await compressLogoImage(file);
    updateField('logoDataUrl', compressed);
  };

  const inputBase =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900/12';

  const getInputBorder = (hasError?: string) =>
    hasError ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-slate-400';

  return (
    <div className="space-y-5">
      {showValidationBanner && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {t.validationBanner}
        </div>
      )}

      {/* Section 1: Identity & Media */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">{t.sectionIdentity}</h2>
          <span className="text-[11px] font-medium text-slate-400">* {t.requiredBadge}</span>
        </div>

        {/* Media Uploads: Photo + Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
          {/* Personal Photo */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-medium text-slate-700">{t.photoLabel}</span>
              <span className="text-[10px] text-slate-400">{t.optionalBadge}</span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 shrink-0 overflow-hidden bg-slate-200/70 border border-slate-300/70 flex items-center justify-center ${
                  card.avatarShape === 'circle' ? 'rounded-full' : 'rounded-xl'
                }`}
              >
                {card.photoDataUrl ? (
                  <img
                    src={card.photoDataUrl}
                    alt={card.fullName || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5 text-slate-400" />
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {card.photoDataUrl ? t.photoChange : t.photoUpload}
                </button>
                {card.photoDataUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRawPhotoForCrop(rawPhotoForCrop || card.photoDataUrl);
                        setCropModalOpen(true);
                      }}
                      title={t.photoCropAction}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Crop className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateField('photoDataUrl', '');
                        setRawPhotoForCrop('');
                      }}
                      title={t.photoRemove}
                      className="inline-flex items-center rounded-lg bg-white border border-slate-200 px-2 py-1.5 text-xs text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Company Logo */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-medium text-slate-700">{t.logoLabel}</span>
              <span className="text-[10px] text-slate-400">{t.optionalBadge}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center p-1.5">
                {card.logoDataUrl ? (
                  <img
                    src={card.logoDataUrl}
                    alt={card.companyName || 'Logo'}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <Building2 className="w-5 h-5 text-slate-300" />
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {card.logoDataUrl ? t.logoChange : t.logoUpload}
                </button>
                {card.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoDataUrl', '')}
                    title={t.logoRemove}
                    className="inline-flex items-center rounded-lg bg-white border border-slate-200 px-2 py-1.5 text-xs text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name (Required) */}
          <div className="sm:col-span-2">
            <label htmlFor="field-fullName" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.fullNameLabel} <span className="text-rose-500">*</span>
            </label>
            <input
              id="field-fullName"
              type="text"
              dir="auto"
              value={card.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder={t.fullNamePlaceholder}
              className={`${inputBase} ${getInputBorder(errors.fullName)}`}
            />
            {errors.fullName && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.fullName}</p>
            )}
          </div>

          {/* Job Title (Required) */}
          <div>
            <label htmlFor="field-jobTitle" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.jobTitleLabel} <span className="text-rose-500">*</span>
            </label>
            <input
              id="field-jobTitle"
              type="text"
              dir="auto"
              value={card.jobTitle}
              onChange={(e) => updateField('jobTitle', e.target.value)}
              placeholder={t.jobTitlePlaceholder}
              className={`${inputBase} ${getInputBorder(errors.jobTitle)}`}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.jobTitle}</p>
            )}
          </div>

          {/* Company Name */}
          <div>
            <label htmlFor="field-companyName" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.companyNameLabel}
            </label>
            <input
              id="field-companyName"
              type="text"
              dir="auto"
              value={card.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              placeholder={t.companyNamePlaceholder}
              className={`${inputBase} border-slate-200 focus:border-slate-400`}
            />
          </div>

          {/* Bio / Tagline */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="field-bio" className="block text-xs font-medium text-slate-700">
                {t.bioLabel}
              </label>
              <span className="text-[11px] font-mono-meta text-slate-400">
                {card.bio.length}/160
              </span>
            </div>
            <textarea
              id="field-bio"
              rows={3}
              dir="auto"
              maxLength={160}
              value={card.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              placeholder={t.bioPlaceholder}
              className={`${inputBase} border-slate-200 focus:border-slate-400 resize-none`}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Direct Contact (Required) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">{t.sectionContact}</h2>
          <span className="text-[11px] font-medium text-slate-400">* {t.requiredBadge}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.phoneLabel} <span className="text-rose-500">*</span>
            </label>
            <div dir="ltr" className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-phone"
                type="tel"
                value={card.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder={t.phonePlaceholder}
                className={`${inputBase} pl-10 ${getInputBorder(errors.phone)}`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="field-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.emailLabel} <span className="text-rose-500">*</span>
            </label>
            <div dir="ltr" className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-email"
                type="email"
                value={card.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder={t.emailPlaceholder}
                className={`${inputBase} pl-10 ${getInputBorder(errors.email)}`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Social & Web Links */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">{t.sectionSocials}</h2>
          <span className="text-[11px] font-medium text-slate-400">{t.optionalBadge}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="field-whatsapp" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.whatsappLabel}
            </label>
            <div dir="ltr" className="relative">
              <WhatsAppIcon className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-whatsapp"
                type="text"
                value={card.socials.whatsapp}
                onChange={(e) => updateSocial('whatsapp', e.target.value)}
                placeholder={t.whatsappPlaceholder}
                className={`${inputBase} pl-10 border-slate-200 focus:border-slate-400`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-linkedin" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.linkedinLabel}
            </label>
            <div dir="ltr" className="relative">
              <LinkedInIcon className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-linkedin"
                type="text"
                value={card.socials.linkedin}
                onChange={(e) => updateSocial('linkedin', e.target.value)}
                placeholder={t.linkedinPlaceholder}
                className={`${inputBase} pl-10 border-slate-200 focus:border-slate-400`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-x" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.xLabel}
            </label>
            <div dir="ltr" className="relative">
              <XIcon className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-x"
                type="text"
                value={card.socials.x}
                onChange={(e) => updateSocial('x', e.target.value)}
                placeholder={t.xPlaceholder}
                className={`${inputBase} pl-10 border-slate-200 focus:border-slate-400`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-instagram" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.instagramLabel}
            </label>
            <div dir="ltr" className="relative">
              <InstagramIcon className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-instagram"
                type="text"
                value={card.socials.instagram}
                onChange={(e) => updateSocial('instagram', e.target.value)}
                placeholder={t.instagramPlaceholder}
                className={`${inputBase} pl-10 border-slate-200 focus:border-slate-400`}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-website" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.websiteLabel}
            </label>
            <div dir="ltr" className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
              <input
                id="field-website"
                type="url"
                value={card.socials.website}
                onChange={(e) => updateSocial('website', e.target.value)}
                placeholder={t.websitePlaceholder}
                className={`${inputBase} pl-10 border-slate-200 focus:border-slate-400`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Appearance */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">{t.sectionAppearance}</h2>

        <div className="space-y-5">
          {/* Expanded 14-Preset Palette */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2.5">{t.themeLabel}</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {CARD_THEME_ORDER.map((themeId) => {
                const preset = CARD_THEME_PRESETS[themeId];
                const meta = t.themes[themeId];
                const active = card.theme === themeId && !hasCustomColors;
                const subtleSelected = card.theme === themeId && hasCustomColors;
                return (
                  <button
                    key={themeId}
                    type="button"
                    onClick={() => selectPresetTheme(themeId)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-all cursor-pointer ${
                      active
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                        : subtleSelected
                          ? 'border-slate-400 bg-slate-50/50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg border border-slate-300/80 shrink-0 flex items-center justify-center overflow-hidden relative"
                      style={{
                        background: `linear-gradient(135deg, ${preset.colors.primary} 55%, ${preset.colors.secondary} 100%)`,
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: preset.colors.accent }}
                      />
                    </span>
                    <span className="min-w-0 text-[11.5px] font-semibold text-slate-800 leading-tight">
                      {meta.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Up to 3 Custom Colors (Primary, Secondary, Accent) */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {t.customColorsLabel}
                  </span>
                  {hasCustomColors && (
                    <span className="rounded-full bg-slate-900 text-white px-2 py-0.5 text-[10px] font-semibold">
                      {t.customizedBadge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.customColorsHint}</p>
              </div>
              {hasCustomColors && (
                <button
                  type="button"
                  onClick={resetAllCustomColors}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.resetColors}</span>
                </button>
              )}
            </div>

            {/* 3 Color Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { slot: 'primary', label: t.primaryColorLabel },
                  { slot: 'secondary', label: t.secondaryColorLabel },
                  { slot: 'accent', label: t.accentColorLabel },
                ] as const
              ).map(({ slot, label }) => {
                const value = resolvedColors[slot];
                const isSlotCustomized = Boolean(card.customColors?.[slot]);
                const isSelectedSlot = activeColorSlot === slot;
                return (
                  <div
                    key={slot}
                    onClick={() => setActiveColorSlot(slot)}
                    className={`rounded-xl border bg-white p-2.5 transition-all cursor-pointer ${
                      isSelectedSlot
                        ? 'border-slate-900 ring-1 ring-slate-900/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[11px] font-semibold text-slate-700">{label}</span>
                      {isSlotCustomized && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearCustomColorSlot(slot);
                          }}
                          aria-label={t.resetColors}
                          className="p-0.5 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div dir="ltr" className="flex items-center gap-2">
                      <label className="relative w-7 h-7 rounded-lg border border-slate-300 overflow-hidden shrink-0 cursor-pointer">
                        <input
                          type="color"
                          value={value}
                          aria-label={label}
                          onFocus={() => setActiveColorSlot(slot)}
                          onChange={(e) => setCustomColor(slot, e.target.value)}
                          className="absolute inset-0 w-10 h-10 -top-1.5 -left-1.5 cursor-pointer border-0 p-0"
                        />
                      </label>
                      <span className="font-mono-meta text-[11.5px] text-slate-700 uppercase select-all">
                        {value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Swatches for Selected Color Slot */}
            <div className="pt-1">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-medium text-slate-500">
                  {t.quickSwatchesLabel} ·{' '}
                  <strong className="text-slate-700">
                    {activeColorSlot === 'primary'
                      ? t.primaryColorLabel
                      : activeColorSlot === 'secondary'
                        ? t.secondaryColorLabel
                        : t.accentColorLabel}
                  </strong>
                </span>
              </div>
              <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                {QUICK_COLOR_SWATCHES.map((swatch) => {
                  const isCurrent = resolvedColors[activeColorSlot] === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setCustomColor(activeColorSlot, swatch)}
                      aria-label={`${activeColorSlot} ${swatch}`}
                      style={{ backgroundColor: swatch }}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer hover:scale-110 ${
                        isCurrent
                          ? 'border-slate-900 ring-2 ring-slate-900/30 scale-110'
                          : 'border-slate-300'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Outer Page Background Color */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {t.pageBgLabel}
                  </span>
                  {hasCustomPageBg && (
                    <span className="rounded-full bg-slate-900 text-white px-2 py-0.5 text-[10px] font-semibold">
                      {t.customizedBadge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.pageBgHint}</p>
              </div>
              {hasCustomPageBg && (
                <button
                  type="button"
                  onClick={() => updateField('pageBackground', undefined)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.pageBgReset}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                dir="ltr"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5"
              >
                <label className="relative w-7 h-7 rounded-lg border border-slate-300 overflow-hidden shrink-0 cursor-pointer">
                  <input
                    type="color"
                    value={resolvedPageBg}
                    aria-label={t.pageBgLabel}
                    onChange={(e) =>
                      updateField(
                        'pageBackground',
                        normalizeHex(e.target.value, DEFAULT_PAGE_BACKGROUND),
                      )
                    }
                    className="absolute inset-0 w-10 h-10 -top-1.5 -left-1.5 cursor-pointer border-0 p-0"
                  />
                </label>
                <span className="font-mono-meta text-[11.5px] text-slate-700 uppercase select-all">
                  {resolvedPageBg}
                </span>
              </div>

              <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                {PAGE_BACKGROUND_SWATCHES.map((swatch) => {
                  const isCurrent = resolvedPageBg === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => updateField('pageBackground', swatch)}
                      aria-label={`${t.pageBgLabel} ${swatch}`}
                      style={{ backgroundColor: swatch }}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer hover:scale-110 ${
                        isCurrent
                          ? 'border-slate-900 ring-2 ring-slate-900/30 scale-110'
                          : 'border-slate-300'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Photo Frame */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              {t.avatarShapeLabel}
            </span>
            <div className="inline-grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70">
              {(['circle', 'rounded'] as AvatarShape[]).map((shape) => {
                const active = card.avatarShape === shape;
                return (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => updateField('avatarShape', shape)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {shape === 'circle' ? t.avatarCircle : t.avatarRounded}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <ImageCropModal
        isOpen={cropModalOpen}
        imageSrc={rawPhotoForCrop}
        shape={card.avatarShape}
        lang={lang}
        onCancel={() => setCropModalOpen(false)}
        onApply={(cropped) => {
          updateField('photoDataUrl', cropped);
          setCropModalOpen(false);
        }}
      />
    </div>
  );
};
