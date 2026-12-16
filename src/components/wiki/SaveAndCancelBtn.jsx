import Button from "../Button";

function SaveAndCancelBtn({ isEditing = true, onclickSave, onclickCancle }) {
  return (
    isEditing && (
      <div className="col-span-2 flex flex-rows justify-center lg:justify-end items-end gap-2">
        <Button
          buttonText="save changes"
          buttonType="button"
          onClick={onclickSave}
          center={false}
          form="square"
        />
        <Button
          buttonText="cancel"
          center={false}
          buttonType="button"
          onClick={onclickCancle}
          color="whiteTeal"
          form="square"
        />
      </div>
    )
  );
}

export default SaveAndCancelBtn;
