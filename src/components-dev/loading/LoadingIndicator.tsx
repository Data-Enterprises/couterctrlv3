// Components
import LoadingIndicatorDev from "./LoadingIndicatorDev";

interface LoadingIndicatorProps {
  message?: string;
  className?: string;
}

/**
 * The old loading pill, kept only for Quicksight. Every other dev screen loads
 * as a skeleton (src/components-dev/skeleton); check:rules fails a new use.
 */
const LoadingIndicator = (props: LoadingIndicatorProps) => <LoadingIndicatorDev {...props} />;

export default LoadingIndicator;
