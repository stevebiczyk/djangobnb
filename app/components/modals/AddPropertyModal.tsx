"use client";

import Image from "next/image";
import Modal from "./Modal";
import { useState } from "react";
import useAddPropertyModal from "@/app/hooks/useAddPropertyModal";
import Categories from "../addproperty/Categories";
import CustomButton from "../forms/CustomButton";
import SelectCountry, { SelectCountryValue } from "../forms/SelectCountry";
import apiService from "@/app/services/apiService";


const AddPropertyModal = () => {


  //
  // States
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<string[]>([]);
  const [dataCategory, setDataCategory] = useState("");
  const [dataTitle, setDataTitle] = useState("");
  const [dataDescription, setDataDescription] = useState("");
  const [dataPrice, setDataPrice] = useState("");
  const [dataBedrooms, setDataBedrooms] = useState("");
  const [dataBathrooms, setDataBathrooms] = useState("");
  const [dataGuests, setDataGuests] = useState("");
  const [dataCountry, setDataCountry] = useState<SelectCountryValue>();
  const [dataImage, setDataImage] = useState<File | null>(null);

  //
  // Hooks
  const addPropertyModal = useAddPropertyModal();
  //
  //
  const setCategory = (category: string) => {
    setDataCategory(category);
  };

  const setImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const tmpImage = event.target.files[0];

      setDataImage(tmpImage);
    }
  };

  const submitForm = async (draft = false) => {


    if (
      dataCategory &&
      dataTitle.trim() &&
      dataDescription &&
      dataPrice && dataBedrooms && dataBathrooms && dataGuests &&
      dataCountry &&
      dataImage
    ) {
      const formData = new FormData();
      const { value, label } = dataCountry as SelectCountryValue; // value = "GB", label = "United Kingdom"
      formData.append("category", dataCategory);
      formData.append("title", dataTitle);
      formData.append("description", dataDescription);
      formData.append("price", dataPrice);
      formData.append("bedrooms", dataBedrooms);
      formData.append("bathrooms", dataBathrooms);
      formData.append("guests", dataGuests);
      // formData.append("country", dataCountry.value);
      formData.append("country", label ?? "");
      formData.append("country_code", value ?? "");
      formData.append("image", dataImage);
      if (draft) formData.append("draft", "true");

      try {
        await apiService.post("/api/properties/create/", formData);
        addPropertyModal.closeModal();
        window.location.assign(draft ? "/myproperties" : "/");

      } catch (reason) {
        setErrors([reason instanceof Error ? reason.message : "Could not add property."]);
      }
    } else {
      setErrors(["Choose a category and country, complete the listing details and add a cover photo."]);
    }
  };

  //
  // Content

  const content = (
    <>
      {currentStep == 1 ? (
        <>
          <h2 className="mb-6 text-2xl">Choose Category</h2>
          <Categories
            dataCategory={dataCategory}
            setCategory={(category) => setCategory(category)}
          />
          <CustomButton label="Next" onClick={() => setCurrentStep(2)} />
        </>
      ) : currentStep == 2 ? (
        <>
          <h2 className="mb-6 text-2xl">Describe your place</h2>

          <div className="pt-3 pb-6 space-y-4">
            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Title">Title</label>
              <input id="listing-Title"
                type="text"
                value={dataTitle}
                onChange={(e) => setDataTitle(e.target.value)}
                className="w-full p-4 border border-gray-600 rounded-xl"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Description">Description</label>
              <textarea id="listing-Description"
                value={dataDescription}
                onChange={(e) => setDataDescription(e.target.value)}
                className="w-full h-[200px] p-4 border border-gray-600 rounded-xl"
              ></textarea>
            </div>
          </div>

          <CustomButton
            label="Previous"
            className="mb-2 bg-black hover:bg-gray-800"
            onClick={() => setCurrentStep(1)}
          />
          <CustomButton label="Next" onClick={() => setCurrentStep(3)} />
        </>
      ) : currentStep == 3 ? (
        <>
          <h2 className="mb-6 text-2xl">Details</h2>

          <div className="pt-3 pb-6 space-y-4">
            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Price-per-night">Price per night</label>
              <input id="listing-Price-per-night"
                type="number"
                value={dataPrice}
                onChange={(e) => setDataPrice(e.target.value)}
                className="w-full p-4 border border-gray-600 rounded-xl"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Number-of-guests">Number of guests</label>
              <input id="listing-Number-of-guests"
                type="number"
                value={dataGuests}
                onChange={(e) => setDataGuests(e.target.value)}
                className="w-full p-4 border border-gray-600 rounded-xl"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Number-of-bedrooms">Number of bedrooms</label>
              <input id="listing-Number-of-bedrooms"
                type="number"
                value={dataBedrooms}
                onChange={(e) => setDataBedrooms(e.target.value)}
                className="w-full p-4 border border-gray-600 rounded-xl"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label htmlFor="listing-Number-of-bathrooms">Number of bathrooms</label>
              <input id="listing-Number-of-bathrooms"
                type="number"
                value={dataBathrooms}
                onChange={(e) => setDataBathrooms(e.target.value)}
                className="w-full p-4 border border-gray-600 rounded-xl"
              />
            </div>
          </div>

          <CustomButton
            label="Previous"
            className="mb-2 bg-black hover:bg-gray-800"
            onClick={() => setCurrentStep(2)}
          />
          <CustomButton label="Next" onClick={() => setCurrentStep(4)} />
        </>
      ) : currentStep == 4 ? (
        <>
          <h2 className="mb-6 text-2xl">Location</h2>

          <div className="pt-3 pb-6 space-y-4">
            <SelectCountry
              value={dataCountry}
              onChange={(value) => setDataCountry(value as SelectCountryValue)}
            />
          </div>

          <CustomButton
            label="Previous"
            className="mb-2 bg-black hover:bg-gray-800"
            onClick={() => setCurrentStep(3)}
          />
          <CustomButton label="Next" onClick={() => setCurrentStep(5)} />
        </>
      ) : (
        <>
          <h2 className="mb-6 text-2xl">Image</h2>

          <div className="pt-3 pb-6 space-y-4">
            <div className="py-4 px-6 bg-gray-600 text-white rounded-xl">
              <input aria-label="Cover photo" className="max-w-full" type="file" accept="image/*" onChange={setImage} />
            </div>
            {dataImage && (
              <div className="w-[200px] h-[150px] relative">
                <Image
                  alt="Uploaded Image"
                  src={URL.createObjectURL(dataImage)}
                  fill
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            )}
          </div>

          {errors.map((error, index) => {
            return (
              <div
                key={index}
                className="p-5 mb-4 bg-red-400 text-white rounded-xl opacity-80"
              >
                {error}
              </div>
            );
          })}

          <CustomButton
            label="Previous"
            className="mb-2 bg-black hover:bg-gray-800"
            onClick={() => setCurrentStep(4)}
          />
          <CustomButton label="Save draft" className="mb-2 bg-black" onClick={() => submitForm(true)} />
          <CustomButton label="Publish listing" onClick={() => submitForm()} />
        </>
      )}
    </>
  );

  return (
    <>
      <Modal
        isOpen={addPropertyModal.isOpen}
        closeModal={addPropertyModal.closeModal}
        label="Add Property"
        content={content}
      />
    </>
  );
};

export default AddPropertyModal;
