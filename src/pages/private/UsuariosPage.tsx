import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { useAlert, useAxios } from '../../hooks';
import { errorHelper, handleZodError } from '../../helpers';
import type { UserType, UserFilterType } from '../../components/users/type';
import { UserTabla, UserFilter, UserHeader, UserDialog } from '../../components/users';
import { schemaUser, type UserFormValues, type UserStatusValues } from '../../models';

export const UsuariosPage = () => {
  const { showAlert } = useAlert();
  const axios = useAxios();

  const [filterStatus, setFilterStatus] = useState<UserFilterType>('all');
  const [search, setSearch] = useState('');
  const [usuarios, setUsuarios] = useState<UserType[]>([]);
  const [total, setTotal] = useState(0);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 1,
    pageSize: 10,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [usuario, setUsuario] = useState<UserType | null>(null);

  useEffect(() => {
    listUsersApi();
  }, [search, filterStatus, paginationModel, sortModel]);

  const listUsersApi = async () => {
    try {
      const orderBy = sortModel[0]?.field;
      const orderDir = sortModel[0]?.sort;
      const response = await axios.get('/users', {
        params: {
          page: paginationModel.page + 1,
          limit: paginationModel.pageSize,
          orderBy,
          orderDir,
          search,
          status: filterStatus === 'all' ? undefined : filterStatus,
        },
      });
      setUsuarios(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
  };

  const handleOpenCreateDialog = () => {
    setOpenDialog(true);
    setUsuario(null);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setUsuario(null);
  };

  const handleOpenEditDialog = (user: UserType) => {
    setOpenDialog(true);
    setUsuario(user);
  };

  // Aquí cambiamos a la firma simple que usa el nuevo UserDialog
  const handleCreateEdit = async (formData: FormData) => {
  const rawData: UserFormValues & UserStatusValues = {
    username: formData.get('username') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
    status: formData.get('status') as 'active' | 'inactive',
  };

  try {
    // Valida todo usando Zod
    schemaUser.parse(rawData);

    if (usuario?.id) {
      // Editar solo username (opcionalmente password si quieres)
      await axios.put(`/users/${usuario.id}`, rawData);
      showAlert('Usuario editado', 'success');
    } else {
      // Crear usuario
      await axios.post('/users', { username: rawData.username, password: rawData.password });
      showAlert('Usuario creado', 'success');
    }

    listUsersApi();
    handleCloseDialog();

  } catch (error) {
    const err = handleZodError<UserFormValues>(error, rawData);
    showAlert(err.message, 'error');
  }
};

  const handleDelete = async (id: number) => {
    try {
      const confirmed = window.confirm('¿Estás seguro de eliminar este usuario?');
      if (!confirmed) return;

      await axios.delete(`/users/${id}`);
      showAlert('Usuario eliminado', 'success');
      listUsersApi();
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
  };
  const toggleUserStatus = async (user: UserType) => {
    try {
      const newStatus = user.status === 'active' ? 'inactive' : 'active';

      await axios.patch(`/users/${user.id}`, {
        status: newStatus,
      });

      showAlert(
        `Usuario ${newStatus === 'active' ? 'activado' : 'inactivado'}`,
        'success'
      );

      listUsersApi(); // refresca la lista
    } catch (error) {
      showAlert(errorHelper(error), 'error');
    }
};


  return (
    <Box sx={{ width: '100%' }}>
      <UserHeader handleOpenCreateDialog={handleOpenCreateDialog} />

      <UserFilter
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        setSearch={setSearch}
      />

      <UserTabla
        users={usuarios}
        rowCount={total}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        sortModel={sortModel}
        setSortModel={setSortModel}
        handleDelete={handleDelete}
        handleOpenEditDialog={handleOpenEditDialog}
        toggleStatus={toggleUserStatus}
      />

      {openDialog && (
        <UserDialog
          open={openDialog}
          user={usuario}
          onClose={handleCloseDialog}
          handleCreateEdit={handleCreateEdit}
        />
      )}
    </Box>
  );
};
