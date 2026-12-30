import { useState, useCallback, useMemo } from 'react';
import {
  useLazyGetDbaStatusQuery,
  useLazyGetUsersListQuery,
  useLazyGetDBAsQuery,
  useDeleteDbaMutation,
  useAssignDbaToUserMutation,
} from '../store/api';
import { extractList, extractPagination } from '../utils/response';
import { toast } from 'react-toastify';
import SweetAlert from '../utils/sweetAlert';
import { useLazySelectOptions } from './useLazySelectOptions';

const BASE_RELATIONS = [
  'legalInformation',
  'merchant',
  'bankAccount',
  'dbaOwners',
  'attributes',
  'lastStatusLog',
  'users',
];

const DEFAULT_RELATIONS = [...BASE_RELATIONS, 'equipments'];
const EMPTY_CONFIG = {};
const EMPTY_PERMISSIONS = {};

/**
 * Shared hook for DBA list pages (InUnderwriting, Complete, Pending, SalesDbaListing).
 * Status/users option APIs load only when loadStatusOptions / loadUsersList is called
 * (e.g. when a status/assign dialog or select opens).
 */
export const useDbaListData = (config = EMPTY_CONFIG, permissions = EMPTY_PERMISSIONS) => {
  const {
    status,
    type = 'normal',
    relations = DEFAULT_RELATIONS,
  } = config;
  const { canViewMerchants, canAssignDBA } = permissions;

  const [dbaData, setDbaData] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const [fetchDbaStatus] = useLazyGetDbaStatusQuery();
  const [fetchUsersList] = useLazyGetUsersListQuery();
  const [fetchDBAs] = useLazyGetDBAsQuery();
  const [deleteDba] = useDeleteDbaMutation();
  const [assignDbaToUser] = useAssignDbaToUserMutation();

  const statusSelect = useLazySelectOptions(fetchDbaStatus, {
    args: { 'conditions[model]': 'dba' },
    enabled: Boolean(canViewMerchants),
  });

  const usersSelect = useLazySelectOptions(fetchUsersList, {
    // Assign dialog shows the user name only — no relations needed
    args: { paginate: 0 },
    enabled: Boolean(canAssignDBA),
  });

  const relationsKey = useMemo(
    () => (Array.isArray(relations) ? relations.join('|') : ''),
    [relations]
  );

  const loadDBAData = useCallback(
    async (
      page = pagination.page,
      pageSize = pagination.pageSize,
      search = searchValue
    ) => {
      if (!canViewMerchants) {
        toast.error('You do not have permission to view merchants.');
        return;
      }
      try {
        setTableLoading(true);
        const params = {
          'relations[]': relations,
          'conditions[legal_info_id]': '',
          'conditions[type]': type,
          ...(status && { status }),
          paginate: 1,
          page,
          per_page: pageSize,
          ...(search && { search }),
        };
        const response = await fetchDBAs(params).unwrap();
        setDbaData(extractList(response));
        setPagination((prev) => {
          const total = extractPagination(response).total ?? prev.total;
          if (prev.total === total) return prev;
          return { ...prev, total };
        });
      } catch (error) {
        console.error('Error loading DBA data:', error);
        toast.error('Failed to load DBA data. Please try again.');
      } finally {
        setTableLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional dependency list
    [
      canViewMerchants,
      fetchDBAs,
      pagination.page,
      pagination.pageSize,
      relations,
      relationsKey,
      searchValue,
      status,
      type,
    ]
  );

  const handleDeleteDba = async (dba, { canDeleteMerchants }) => {
    if (!canDeleteMerchants) {
      toast.error('You do not have permission to delete merchants.');
      return;
    }
    const result = await SweetAlert.deleteConfirm(dba.name || 'this DBA');
    if (!result?.isConfirmed) return;
    try {
      setProcessingId(dba.id);
      await deleteDba(dba.id).unwrap();
      await SweetAlert.success({ text: 'DBA record deleted successfully.' });
      loadDBAData();
    } catch (error) {
      toast.error(error?.message || 'Failed to delete DBA.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleAssignDba = async (dbaId, userId) => {
    if (!canAssignDBA) return;
    try {
      setProcessingId(dbaId);
      await assignDbaToUser({ id: dbaId, userId }).unwrap();
      toast.success('DBA assigned successfully.');
      loadDBAData();
    } catch (error) {
      toast.error(error?.message || 'Failed to assign DBA.');
    } finally {
      setProcessingId(null);
    }
  };

  return {
    dbaData,
    loading: false,
    tableLoading,
    processingId,
    statusOptions: statusSelect.options,
    statusOptionsLoading: statusSelect.loading,
    loadStatusOptions: statusSelect.load,
    usersList: usersSelect.options,
    usersListLoading: usersSelect.loading,
    loadUsersList: usersSelect.load,
    searchValue,
    setSearchValue,
    pagination,
    setPagination,
    loadDBAData,
    handleDeleteDba,
    handleAssignDba,
  };
};
