// Components
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";

/** The editor's place once every list has been deleted. */
const NoList = () => (
  <div className="flex-1 min-w-0 cc-panel shadow-lg">
    <EmptyPrompt
      title="No lists yet"
      description="Press + New list to start one"
    />
  </div>
);

export default NoList;
