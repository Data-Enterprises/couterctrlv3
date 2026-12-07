// Hooks
import { useEffect, useMemo, useState } from "react";
import { useBaseGroupsCtx } from "../../hooks";

// API
import { getBaseGroupUsers } from "../../../../../api/baseGroups";

// Utils
import { datasetSummary, withAll } from "../../../../../components-dev/export/utils";
import { downloadCsv } from "../../../../../utils/csvExport";
import { buildStoresCsv, buildUsersCsv } from "../utils";
import { reasonOf } from "../../../../../utils/serverError";
import { withinReachOf } from "../utils/userReach";

// Interfaces
import type { ExportDataset } from "../interfaces";
import type {
  BaseGroupUserRow,
  BaseGroupUsersResp,
  CompanyBaseGroup,
  Store,
  User,
} from "../../../../../interfaces";

// Components
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface BaseGroupExportModalProps {
  onClose: () => void;
  group: CompanyBaseGroup;
  companyName: string;
  assigned: Store[];
  unassigned: Store[];
  /** Every user, with levels: the group's user rows carry none. */
  users: User[];
}

/** The Export CSV pop-up for a base group: tick assigned or unassigned stores and users, then download.
 *  Users are limited to those the viewer's level can reach. */
const BaseGroupExportModal = ({
  onClose,
  group,
  companyName,
  assigned,
  unassigned,
  users,
}: BaseGroupExportModalProps) => {
  const ctx = useBaseGroupsCtx();
  const groupName = group.name;
  const [selected, setSelected] = useState<Set<ExportDataset>>(() => new Set());
  const toggle = (d: ExportDataset) =>
    setSelected((p) => withAll(p, [d], !p.has(d)));

  /**
   * The group's users, read when the window opens (the Users tab's copy may
   * not be loaded), narrowed by the same level rule as the screen.
   */
  const [people, setPeople] = useState<{
    assigned: BaseGroupUserRow[];
    unassigned: BaseGroupUserRow[];
  } | null>(null);
  const [peopleError, setPeopleError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    getBaseGroupUsers(ctx.url, ctx.token, group.id, group.company)
      .then((resp) => {
        if (!live) return;
        const j: BaseGroupUsersResp = resp.data;
        if (j.error === 0) {
          setPeople({ assigned: j.assigned, unassigned: j.unassigned });
        } else {
          setPeopleError(j.msg || "Could not read this group's users.");
        }
      })
      .catch((err) => live && setPeopleError(reasonOf(err)));
    return () => {
      live = false;
    };
  }, [group.id, group.company]);

  const reach = useMemo(
    () => withinReachOf(users, ctx.userLevel),
    [users, ctx.userLevel],
  );
  const byId = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const assignedUsers = people?.assigned.filter(reach) ?? [];
  const unassignedUsers = people?.unassigned.filter(reach) ?? [];
  // Levels arrive with the full user list; until then nobody is in reach,
  // which would read as an empty group rather than as still loading.
  const peopleReady = people !== null && users.length > 0;

  const userDetail = (count: number, some: string, none: string) =>
    peopleError
      ? peopleError
      : !peopleReady
        ? "Loading users…"
        : count
          ? some
          : none;

  const handleDownload = () => {
    const sections: string[] = [];
    if (selected.has("assigned"))
      sections.push(buildStoresCsv(assigned, `Assigned Stores — ${groupName}`));
    if (selected.has("unassigned"))
      sections.push(
        buildStoresCsv(unassigned, `Unassigned Stores — ${groupName}`),
      );
    if (selected.has("assignedUsers"))
      sections.push(
        buildUsersCsv(assignedUsers, byId, `Assigned Users — ${groupName}`),
      );
    if (selected.has("unassignedUsers"))
      sections.push(
        buildUsersCsv(unassignedUsers, byId, `Unassigned Users — ${groupName}`),
      );
    if (!sections.length) return;

    const hasStores = selected.has("assigned") || selected.has("unassigned");
    const hasUsers =
      selected.has("assignedUsers") || selected.has("unassignedUsers");
    const what =
      hasStores && hasUsers
        ? "stores_and_users"
        : hasUsers
          ? "users"
          : "stores";
    const safeName = `${companyName}_${groupName}`.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(sections.join("\n\n"), `${safeName}_${what}.csv`);
    onClose();
  };

  const groups: {
    title: string;
    noun: string;
    options: {
      id: ExportDataset;
      label: string;
      description: string;
      count: number;
    }[];
  }[] = [
    {
      title: "Stores",
      noun: "stores",
      options: [
        {
          id: "assigned",
          label: "Assigned stores",
          description: assigned.length
            ? `In ${groupName}`
            : "No stores assigned yet",
          count: assigned.length,
        },
        {
          id: "unassigned",
          label: "Unassigned stores",
          description: unassigned.length
            ? `Not in ${groupName}`
            : "None remaining",
          count: unassigned.length,
        },
      ],
    },
    {
      title: "Users",
      noun: "users",
      options: [
        {
          id: "assignedUsers",
          label: "Assigned users",
          description: userDetail(
            assignedUsers.length,
            `Holding ${groupName}`,
            "Nobody holds this group yet",
          ),
          count: peopleReady ? assignedUsers.length : 0,
        },
        {
          id: "unassignedUsers",
          label: "Unassigned users",
          description: userDetail(
            unassignedUsers.length,
            "Users who don't hold it",
            "Everyone holds it",
          ),
          count: peopleReady ? unassignedUsers.length : 0,
        },
      ],
    },
  ];
  const picked = groups
    .flatMap((g) => g.options)
    .filter((o) => selected.has(o.id));

  return (
    <ExportWindow
      subtitle={`${companyName} | ${groupName}`}
      onClose={onClose}
      summary={datasetSummary(picked.map((o) => o.label))}
      disabled={!selected.size}
      onDownload={handleDownload}
    >
      {groups.map(({ title, noun, options }) => (
        <ExportGroup key={title} title={title}>
          {options.map(({ id, label, description, count }) => (
            <PresetOption
              key={id}
              label={label}
              description={description}
              note={count ? `${count.toLocaleString()} ${noun}` : undefined}
              disabled={!count}
              checked={selected.has(id)}
              onToggle={() => toggle(id)}
            />
          ))}
        </ExportGroup>
      ))}
    </ExportWindow>
  );
};

export default BaseGroupExportModal;
