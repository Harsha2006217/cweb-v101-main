"use client";

import type React from "react";
import { useState, useEffect, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, ArrowRight, Globe } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { ProgramDuration } from "@/lib/types";
import { MultiStepForm } from "@/components/multi-step-form";
import { DragDropUpload } from "@/components/drag-drop-upload";
import { InstitutionCalendar } from "@/components/institution-calendar";
import { GooglePlacesAutocomplete } from "@/components/google-places-autocomplete";

const FORM_STEPS = [
  { id: "basic", title: "Basisgegevens", description: "Contactinformatie" },
  { id: "program", title: "Programma", description: "Activiteit details" },
  { id: "availability", title: "Beschikbaarheid", description: "Tijdsloten" },
  { id: "review", title: "Controleren", description: "Overzicht" },
];

export function EditContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const token = searchParams.get("token");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    institutionName: "",
    generalEmail: "",
    website: "",
    contactPerson: "",
    email: "",
    emailConfirm: "",
    postalAddress: {
      postalStreet: "",
      postalNumber: "",
      postalPostcode: "",
      postalCity: "",
    },
    visitAddress: {
      visitStreet: "",
      visitNumber: "",
      visitPostcode: "",
      visitCity: "",
    },
    sameAddress: false,
    addressUnknown: false,
    description: "",
    activityDescription: "",
    availability: [],
    capacity: "",
    duration: "60",
    comments: "",
  });
  const [logo, setLogo] = useState<File | null>(null);
  const [availability, setAvailability] = useState<Record<string, string[]>>(
    {}
  );
  const [emailError, setEmailError] = useState("");
  const [emailWrongFormatError, setEmailWrongFormatError] = useState("");

  const handleNext = () => {
    if (currentStep < FORM_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  //Fetching DB data
  useEffect(() => {
    async function fetchData() {
      if (!token) {
        setLoading(false);
        router.push("/404");
        return;
      }

      try {
        const supabase = createClient();

        // Fetch institution
        const { data: instData, error: instError } = await supabase
          .from("culturele_instellingen")
          .select()
          .eq("edit_token", token)
          .single();
        console.log("Fetched institution data:", instData, instError);
        console.log("Example:", instData.postadres.postalStreet);

        if (instError) throw instError;

        // Pre-fill form data
        setFormData({
          institutionName: instData.naam_instelling,
          generalEmail: instData.algemeen_email,
          website: instData.website || "",
          contactPerson: instData.naam_contactpersoon,
          email: instData.email_contactpersoon,
          emailConfirm: instData.email_contactpersoon,
          postalAddress: {
            postalStreet: instData.postadres?.postalStreet || "",
            postalNumber: instData.postadres?.postalNumber || "",
            postalPostcode: instData.postadres?.postalPostcode || "",
            postalCity: instData.postadres?.postalCity || "",
          },
          visitAddress: {
            visitStreet: instData.bezoekadres?.visitStreet || "",
            visitNumber: instData.bezoekadres?.visitNumber || "",
            visitPostcode: instData.bezoekadres?.visitPostcode || "",
            visitCity: instData.bezoekadres?.visitCity || "",
          },
          sameAddress: instData.same_address || false,
          addressUnknown: instData.address_unknown || false,
          description: instData.beschrijving_instelling,
          activityDescription: instData.beschrijving_activiteit,
          availability: instData.beschikbaarheid,
          capacity: instData.aantal_klassen_per_tijdslot,
          duration: instData.tijdsduur_minuten,
          comments: instData.opmerkingen || "",
        });

        // Group availability by date
        const grouped: Record<string, string[]> = {};
        const parsedAvailability = instData.beschikbaarheid || [];
        parsedAvailability.forEach(
          (slot: { date: string | number; start_time: string }) => {
            if (!grouped[slot.date]) {
              grouped[slot.date] = [];
            }
            grouped[slot.date].push(slot.start_time);
          }
        );
        setAvailability(grouped);
      } catch (error) {
        console.error("[v0] Error fetching data:", error);
        toast({
          title: "Fout",
          description: "Kon gegevens niet laden",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token, toast]);

  const handleInputChange = (field: string, value: string | boolean) => {
    // Handle nested address fields
    if (field.startsWith("postal") && field !== "postalAddress") {
      setFormData((prev) => ({
        ...prev,
        postalAddress: {
          ...prev.postalAddress,
          [field]: value as string,
        },
      }));
      return;
    }
    if (field.startsWith("visit") && field !== "visitAddress") {
      setFormData((prev) => ({
        ...prev,
        visitAddress: {
          ...prev.visitAddress,
          [field]: value as string,
        },
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "emailConfirm" || field === "email") {
      if (field === "emailConfirm" && value !== formData.email) {
        setEmailError("E-mailadressen komen niet overeen");
      } else if (
        field === "email" &&
        formData.emailConfirm &&
        value !== formData.emailConfirm
      ) {
        setEmailError("E-mailadressen komen niet overeen");
      } else {
        setEmailError("");
      }
    }
  };

  // Handle Google Places selection
  const handlePlaceSelect = useCallback(
    (
      place: {
        name: string;
        formatted_address: string;
        website?: string;
      },
      parsedAddress: {
        street: string;
        number: string;
        postcode: string;
        city: string;
      }
    ) => {
      setFormData((prev) => ({
        ...prev,
        institutionName: place.name,
        website: place.website || prev.website,
        // Auto-fill visit address from Google Places
        postalAddress: {
          postalStreet: parsedAddress.street || prev.postalAddress.postalStreet,
          postalNumber: parsedAddress.number || prev.postalAddress.postalNumber,
          postalPostcode:
            parsedAddress.postcode || prev.postalAddress.postalPostcode,
          postalCity: parsedAddress.city || prev.postalAddress.postalCity,
        },
      }));

      toast({
        title: "Instelling gevonden",
        description: `${place.name} - adresgegevens zijn automatisch ingevuld`,
      });
    },
    [toast]
  );

  // Formdata submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.email !== formData.emailConfirm) {
      setEmailError("E-mailadressen komen niet overeen");
      return;
    }

    const hasAvailability = Object.values(availability).some(
      (times) => times.length > 0
    );
    if (!hasAvailability) {
      toast({
        title: "Fout",
        description: "Selecteer minimaal één tijdslot in de kalender",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const calculateEndTime = (startTime: string, duration: number): string => {
      const [hours, minutes] = startTime.split(":").map(Number);
      const endMinutes = minutes + duration;
      const endHours = hours + Math.floor(endMinutes / 60);
      const finalMinutes = endMinutes % 60;
      return `${String(endHours).padStart(2, "0")}:${String(
        finalMinutes
      ).padStart(2, "0")}`;
    };

    try {
      const supabase = createClient();

      // let logoUrl = null;
      // if (logo) {
      //   const fileExt = logo.name.split(".").pop();
      //   const fileName = `${editToken}.${fileExt}`;
      //   const { data: uploadData, error: uploadError } = await supabase.storage
      //     .from("institution-logos")
      //     .upload(fileName, logo);

      //   if (uploadError) throw uploadError;

      //   const {
      //     data: { publicUrl },
      //   } = supabase.storage.from("institution-logos").getPublicUrl(fileName);

      //   logoUrl = publicUrl;
      // }
      // Prepare addresses
      const postalAddress = {
        postalStreet: formData.postalAddress.postalStreet,
        postalNumber: formData.postalAddress.postalNumber,
        postalPostcode: formData.postalAddress.postalPostcode,
        postalCity: formData.postalAddress.postalCity,
      };
      const visitAddress = formData.addressUnknown
        ? "Nog niet bekend"
        : formData.sameAddress
        ? postalAddress
        : {
            visitStreet: formData.visitAddress.visitStreet,
            visitNumber: formData.visitAddress.visitNumber,
            visitPostcode: formData.visitAddress.visitPostcode,
            visitCity: formData.visitAddress.visitCity,
          };

      // setSaving(true)
      try {
        const response = await fetch("/api/aanmelden/instellingen", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            institutionName: formData.institutionName,
            algemeenEmail: formData.generalEmail,
            website: formData.website || null,
            contactPerson: formData.contactPerson,
            logo: logo,
            email: formData.email,
            address: formData.visitAddress,
            sameAddress: formData.sameAddress,
            addressUnknown: formData.addressUnknown,
            postadres: formData.postalAddress,
            beschrijvingInstelling: formData.description,
            beschrijvingActiviteit: formData.activityDescription,
            capacity: Number.parseInt(formData.capacity),
            duration: Number.parseInt(formData.duration) as ProgramDuration,
            durationInt: Number.parseInt(formData.duration),
            availInt: Object.entries(availability).flatMap(([date, times]) =>
              times.map((time) => ({
                date,
                start_time: time,
                end_time: calculateEndTime(
                  time,
                  Number.parseInt(formData.duration)
                ),
              }))
            ),
            opmerkingen: formData.comments || null,
            token,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Er is iets misgegaan");
        }

        toast({
          title: "Aanmelding succesvol!",
          description:
            "U ontvangt een bevestigingsmail met een link om uw gegevens aan te passen.",
        });

        router.push(`/instellingen/bevestiging`);
      } catch (error) {
        // Don't fail registration if email fails
        console.error("[v0] DB error:", error);
      }
    } catch (error) {
      console.error("[v0] Submission error:", error);
      toast({
        title: "Fout",
        description: "Kon de aanmelding niet versturen",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      );
    }
  };

  const isStep1Valid = () => {
    const basicFieldsValid =
      formData.institutionName &&
      formData.generalEmail &&
      formData.contactPerson &&
      formData.email &&
      formData.emailConfirm &&
      !emailError &&
      !emailWrongFormatError &&
      formData.postalAddress.postalStreet &&
      formData.postalAddress.postalNumber &&
      formData.postalAddress.postalPostcode &&
      formData.postalAddress.postalCity;

    if (!basicFieldsValid) return false;

    // If same address is not checked and address is not unknown, validate visit address
    if (!formData.sameAddress && !formData.addressUnknown) {
      return (
        formData.visitAddress.visitStreet &&
        formData.visitAddress.visitNumber &&
        formData.visitAddress.visitPostcode &&
        formData.visitAddress.visitCity
      );
    }

    return true;
  };

  const isStep2Valid = () => {
    return (
      formData.description &&
      formData.activityDescription &&
      formData.capacity &&
      formData.duration
    );
  };

  const isStep3Valid = () => {
    const hasAvailability = Object.values(availability).some(
      (times) => times.length > 0
    );
    return hasAvailability;
  };

  const isCurrentStepValid = () => {
    switch (currentStep) {
      case 0:
        return isStep1Valid();
      case 1:
        return isStep2Valid();
      case 2:
        return isStep3Valid();
      case 3:
        return true; // Review step
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-purple-50 to-blue-50 py-6 sm:py-12 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6 animate-fadeInDown">
          <Button
            asChild
            variant="ghost"
            className="hover:bg-pink-100 transition-colors text-sm sm:text-base"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Terug naar home</span>
              <span className="sm:hidden">Terug</span>
            </Link>
          </Button>
          {/* <AutoSaveIndicator isSaving={isSaving} lastSaved={lastSaved} /> */}
        </div>

        <div className="mb-6 sm:mb-8 animate-fadeInUp">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-2 text-purple-900">
            Aanmelden Culturele Instelling
          </h1>
          <p className="text-gray-700 text-sm sm:text-base md:text-lg leading-relaxed">
            Meld uw instelling aan voor de Culturele INTROWEEK MBO 2026 (31
            augustus - 4 september 2026)
          </p>
          <div className="mt-3 space-y-2">
            <p className="text-xs sm:text-sm text-pink-600 font-bold bg-pink-50 px-3 sm:px-4 py-2 rounded-lg inline-block">
              Aanmelden voor culturele instellingen is tot 1 maart 2026
            </p>
            <p className="text-xs sm:text-sm text-gray-600">
              Het systeem blijft open staan tot 1 mei 2026 ook voor
              veranderingen
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="animate-fadeInUp">
          <MultiStepForm
            steps={FORM_STEPS}
            currentStep={currentStep}
            onStepChange={setCurrentStep}
          >
            {/* Step 1: Basic Information */}
            {currentStep === 0 && (
              <div className="space-y-4 sm:space-y-6 animate-scaleIn">
                <h2 className="text-xl sm:text-2xl font-black text-purple-900 mb-4 sm:mb-6 flex items-center gap-2">
                  <span className="bg-pink-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                    1
                  </span>
                  Basisgegevens
                </h2>

                <div className="space-y-2">
                  <Label htmlFor="institutionName" className="font-semibold">
                    Naam van de culturele instelling{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-sm text-gray-600">
                    Begin te typen om uw instelling te zoeken via Google Places
                  </p>
                  <GooglePlacesAutocomplete
                    id="institutionName"
                    value={formData.institutionName}
                    onChange={(value) =>
                      handleInputChange("institutionName", value)
                    }
                    onPlaceSelect={handlePlaceSelect}
                    placeholder="Bijv. Van Gogh Museum"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website" className="font-semibold flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Website van de instelling
                  </Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) =>
                      handleInputChange("website", e.target.value)
                    }
                    placeholder="https://www.instelling.nl"
                    className="transition-all focus:ring-pink-500 focus:border-pink-500"
                  />
                  <p className="text-xs text-gray-500">
                    Dit wordt automatisch ingevuld als u een instelling selecteert
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="generalEmail" className="font-semibold">
                    Algemeen e-mailadres instelling{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="generalEmail"
                    type="email"
                    pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
                    value={formData.generalEmail}
                    onChange={(e) =>
                      handleInputChange("generalEmail", e.target.value)
                    }
                    placeholder="info@instelling.nl"
                    required
                    className="transition-all focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactPerson" className="font-semibold">
                      Naam contactpersoon{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="contactPerson"
                      value={formData.contactPerson}
                      onChange={(e) =>
                        handleInputChange("contactPerson", e.target.value)
                      }
                      placeholder="Voornaam Achternaam"
                      required
                      className="transition-all focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-semibold">
                      E-mailadres contactpersoon{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      placeholder="naam@instelling.nl"
                      required
                      className={`transition-all focus:ring-pink-500 focus:border-pink-500 ${
                        emailWrongFormatError ? "border-red-500" : ""
                      }`}
                      onInvalid={() =>
                        setEmailWrongFormatError("Ongeldig e-mailadres formaat")
                      }
                      onInput={() => setEmailWrongFormatError("")}
                    />
                    {emailWrongFormatError && (
                      <p className="text-sm text-red-600 flex items-center gap-1 mt-2">
                        ⚠ {emailWrongFormatError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emailConfirm" className="font-semibold">
                    Bevestig e-mailadres <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="emailConfirm"
                    type="email"
                    pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
                    value={formData.emailConfirm}
                    onChange={(e) =>
                      handleInputChange("emailConfirm", e.target.value)
                    }
                    placeholder="Herhaal e-mailadres"
                    required
                    className={`transition-all focus:ring-pink-500 focus:border-pink-500 ${
                      emailError ? "border-red-500" : ""
                    }`}
                  />
                  {emailError && (
                    <p className="text-sm text-red-600 flex items-center gap-1 mt-2">
                      ⚠ {emailError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo" className="font-semibold">
                    Logo van de instelling{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-sm text-gray-600">
                    Upload hier het logo van uw instelling voor het
                    programmaboekje
                  </p>
                  <DragDropUpload onFileSelect={setLogo} currentFile={logo} />
                </div>

                <div className="space-y-4">
                  <Label className="font-semibold text-lg">
                    Postadres van de instelling{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <div className="grid md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                      <Label htmlFor="postalStreet" className="text-sm">
                        Straatnaam
                      </Label>
                      <Input
                        id="postalStreet"
                        value={formData.postalAddress.postalStreet}
                        onChange={(e) =>
                          handleInputChange("postalStreet", e.target.value)
                        }
                        placeholder="Straatnaam"
                        required
                        className="transition-all focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="postalNumber" className="text-sm">
                        Huisnummer
                      </Label>
                      <Input
                        id="postalNumber"
                        value={formData.postalAddress.postalNumber}
                        onChange={(e) =>
                          handleInputChange("postalNumber", e.target.value)
                        }
                        placeholder="Huisnummer"
                        required
                        className="transition-all focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="postalPostcode" className="text-sm">
                        Postcode
                      </Label>
                      <Input
                        id="postalPostcode"
                        value={formData.postalAddress.postalPostcode}
                        onChange={(e) =>
                          handleInputChange("postalPostcode", e.target.value)
                        }
                        placeholder="1234 AB"
                        required
                        className="transition-all focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCity" className="text-sm">
                        Plaats
                      </Label>
                      <Input
                        id="postalCity"
                        value={formData.postalAddress.postalCity}
                        onChange={(e) =>
                          handleInputChange("postalCity", e.target.value)
                        }
                        placeholder="Plaats"
                        required
                        className="transition-all focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                  <input
                    type="checkbox"
                    id="sameAddress"
                    checked={formData.sameAddress}
                    onChange={(e) =>
                      handleInputChange("sameAddress", e.target.checked)
                    }
                    className="h-5 w-5 rounded accent-pink-500 cursor-pointer"
                  />
                  <Label
                    htmlFor="sameAddress"
                    className="font-normal cursor-pointer text-gray-700"
                  >
                    Bezoekadres is hetzelfde als postadres
                  </Label>
                </div>

                {!formData.sameAddress && (
                  <div className="space-y-4">
                    <Label className="font-semibold text-lg">
                      Bezoekadres van de instelling{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <div className="grid md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="visitStreet" className="text-sm">
                          Straatnaam
                        </Label>
                        <Input
                          id="visitStreet"
                          value={formData.visitAddress.visitStreet}
                          onChange={(e) =>
                            handleInputChange("visitStreet", e.target.value)
                          }
                          placeholder="Straatnaam"
                          required={!formData.addressUnknown}
                          disabled={formData.addressUnknown}
                          className="transition-all focus:ring-pink-500 focus:border-pink-500"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="visitNumber" className="text-sm">
                          Huisnummer
                        </Label>
                        <Input
                          id="visitNumber"
                          value={formData.visitAddress.visitNumber}
                          onChange={(e) =>
                            handleInputChange("visitNumber", e.target.value)
                          }
                          placeholder="Huisnummer"
                          required={!formData.addressUnknown}
                          disabled={formData.addressUnknown}
                          className="transition-all focus:ring-pink-500 focus:border-pink-500"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="visitPostcode" className="text-sm">
                          Postcode
                        </Label>
                        <Input
                          id="visitPostcode"
                          value={formData.visitAddress.visitPostcode}
                          onChange={(e) =>
                            handleInputChange("visitPostcode", e.target.value)
                          }
                          placeholder="1234 AB"
                          required={!formData.addressUnknown}
                          disabled={formData.addressUnknown}
                          className="transition-all focus:ring-pink-500 focus:border-pink-500"
                        />
                      </div>
                      <div>
                        <Label htmlFor="visitCity" className="text-sm">
                          Plaats
                        </Label>
                        <Input
                          id="visitCity"
                          value={formData.visitAddress.visitCity}
                          onChange={(e) =>
                            handleInputChange("visitCity", e.target.value)
                          }
                          placeholder="Plaats"
                          required={!formData.addressUnknown}
                          disabled={formData.addressUnknown}
                          className="transition-all focus:ring-pink-500 focus:border-pink-500"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                      <input
                        type="checkbox"
                        id="addressUnknown"
                        checked={formData.addressUnknown}
                        onChange={(e) =>
                          handleInputChange("addressUnknown", e.target.checked)
                        }
                        className="h-5 w-5 rounded accent-pink-500 cursor-pointer"
                      />
                      <Label
                        htmlFor="addressUnknown"
                        className="font-normal cursor-pointer text-gray-700"
                      >
                        Bezoekadres is nog niet bekend
                      </Label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Program Information */}
            {currentStep === 1 && (
              <div className="space-y-4 sm:space-y-6 animate-scaleIn">
                <h2 className="text-xl sm:text-2xl font-black text-purple-900 mb-4 sm:mb-6 flex items-center gap-2">
                  <span className="bg-yellow-400 text-black px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                    2
                  </span>
                  Programma Informatie
                </h2>

                <div className="space-y-2">
                  <Label htmlFor="description" className="font-semibold">
                    Beschrijving van de instelling{" "}
                    <span className="text-red-700">*</span>
                  </Label>
                  <p className="text-sm text-gray-600">
                    Dit zal in het programmaboekje vermeld worden
                  </p>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    placeholder="Beschrijf uw instelling en wat maakt het bijzonder..."
                    rows={4}
                    required
                    className="transition-all focus:ring-pink-500 focus:border-pink-500 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="activityDescription"
                    className="font-semibold"
                  >
                    Beschrijving activiteit INTROWEEK{" "}
                    <span className="text-red-700">*</span>
                  </Label>
                  <p className="text-sm text-gray-600">
                    Wat kunnen studenten verwachten bij het bezoek?
                  </p>
                  <Textarea
                    id="activityDescription"
                    value={formData.activityDescription}
                    onChange={(e) =>
                      handleInputChange("activityDescription", e.target.value)
                    }
                    placeholder="Beschrijf de activiteiten, workshop, rondleiding, etc..."
                    rows={4}
                    required
                    className="transition-all focus:ring-pink-500 focus:border-pink-500 resize-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="capacity" className="font-semibold">
                      Aantal klassen per tijdslot{" "}
                      <span className="text-red-700">*</span>
                    </Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      max="10"
                      value={formData.capacity}
                      onChange={(e) =>
                        handleInputChange("capacity", e.target.value)
                      }
                      placeholder="Bijv. 4"
                      required
                      className="transition-all focus:ring-pink-500 focus:border-pink-500"
                    />
                    <p className="text-xs text-gray-600">
                      ⚡ Gemiddeld 25 studenten per klas
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration" className="font-semibold">
                      Duur programma (minuten){" "}
                      <span className="text-red-700">*</span>
                    </Label>
                    <select
                      id="duration"
                      value={formData.duration}
                      onChange={(e) =>
                        handleInputChange("duration", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-all focus:ring-pink-500 focus:border-pink-500"
                      required
                    >
                      <option value="60">60 minuten</option>
                      <option value="75">75 minuten</option>
                      <option value="90">90 minuten</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Availability */}
            {currentStep === 2 && (
              <div className="space-y-4 sm:space-y-6 animate-scaleIn">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                    3
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-purple-900">
                    Beschikbaarheid
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-gray-700 bg-blue-50 px-3 sm:px-4 py-3 rounded-lg">
                  Selecteer de dagen waarop uw instelling studenten kan
                  ontvangen
                </p>

                <InstitutionCalendar
                  availability={availability}
                  onChange={setAvailability}
                />

                <div className="space-y-2 pt-6 border-t">
                  <Label htmlFor="comments" className="font-semibold">
                    Opmerkingen / Uitzonderingen
                  </Label>
                  <p className="text-sm text-gray-600">
                    Optioneel: Bijzonderheden waar we op moeten letten
                  </p>
                  <Textarea
                    id="comments"
                    value={formData.comments}
                    onChange={(e) =>
                      handleInputChange("comments", e.target.value)
                    }
                    placeholder="Bijv. afwijkende tijden, speciale wensen, allergieinformatie, etc."
                    rows={3}
                    className="transition-all focus:ring-pink-500 focus:border-pink-500 resize-none"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {currentStep === 3 && (
              <div className="space-y-4 sm:space-y-6 animate-scaleIn">
                <h2 className="text-xl sm:text-2xl font-black text-purple-900 mb-4 sm:mb-6 flex items-center gap-2">
                  <span className="bg-green-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                    4
                  </span>
                  Controleer uw gegevens
                </h2>

                <Card className="p-4 sm:p-6 bg-linear-to-br from-pink-50 to-purple-50 border-2 border-pink-200 hover:shadow-lg transition-shadow">
                  <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4 text-pink-900 flex items-center gap-2">
                    <span className="text-xl sm:text-2xl">📋</span>{" "}
                    Basisgegevens
                  </h3>
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    <p className="wrap-break-word">
                      <strong>Instelling:</strong> {formData.institutionName}
                    </p>
                    <p className="wrap-break-word">
                      <strong>Contactpersoon:</strong> {formData.contactPerson}
                    </p>
                    <p className="wrap-break-word">
                      <strong>Email:</strong> {formData.email}
                    </p>
                    <p className="wrap-break-word">
                      <strong>Logo:</strong>{" "}
                      {logo?.name ? `✅ ${logo.name}` : "❌ Geen logo geüpload"}
                    </p>
                  </div>
                </Card>

                <Card className="p-4 sm:p-6 bg-linear-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:shadow-lg transition-shadow">
                  <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-4 text-orange-900 flex items-center gap-2">
                    <span className="text-xl sm:text-2xl">🎭</span> Programma
                  </h3>
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    <p>
                      <strong>Capaciteit:</strong> {formData.capacity} studenten
                      per tijdslot
                    </p>
                    <p>
                      <strong>Duur:</strong> {formData.duration} minuten
                    </p>
                    <p>
                      <strong>Tijdsloten:</strong>{" "}
                      {Object.values(availability).reduce(
                        (total, times) => total + times.length,
                        0
                      )}{" "}
                      geselecteerd
                    </p>
                  </div>
                </Card>
              </div>
            )}
          </MultiStepForm>

          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row justify-between mt-6 sm:mt-8 gap-3 sm:gap-4 animate-fadeInUp">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="font-semibold hover:bg-gray-100 transition-colors bg-transparent text-sm sm:text-base order-2 sm:order-1"
            >
              ← Vorige
            </Button>
            {currentStep < FORM_STEPS.length - 1 ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={!isCurrentStepValid()}
                className="bg-linear-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none text-sm sm:text-base py-3 order-1 sm:order-2"
              >
                Volgende →
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 text-sm sm:text-base py-3 order-1 sm:order-2"
                disabled={!!emailError || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    Bezig met aanmelden...
                  </>
                ) : (
                  <>✓ Aanmelding Versturen</>
                )}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BewerkenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      }
    >
      <EditContent />
    </Suspense>
  );
}
