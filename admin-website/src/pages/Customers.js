import React, { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { FiSearch, FiUser, FiMail, FiPhone, FiMapPin, FiTrash2, FiEdit2, FiRefreshCw } from 'react-icons/fi';
import { customersAPI } from '../services/api';

const Container = styled.div`
	padding: 24px;
	background: transparent;
`;

const Header = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 16px;
`;

const Title = styled.h1`
	font-size: 24px;
	font-weight: 700;
	color: #1e293b;
	margin: 0;
`;

const Actions = styled.div`
	display: flex;
	gap: 12px;
`;

const RefreshButton = styled.button`
	display: inline-flex;
	align-items: center;
	gap: 8px;
	padding: 10px 14px;
	background: white;
	border: 1px solid #e2e8f0;
	border-radius: 10px;
	color: #1f2937;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		background: #f9fafb;
	}
`;

const Toolbar = styled.div`
	display: grid;
	grid-template-columns: 1fr 160px 160px;
	gap: 12px;
	margin-bottom: 16px;
`;

const SearchBox = styled.div`
	display: flex;
	align-items: center;
	gap: 8px;
	background: white;
	border: 1px solid #e2e8f0;
	border-radius: 10px;
	padding: 10px 12px;
`;

const SearchInput = styled.input`
	flex: 1;
	border: none;
	outline: none;
	background: transparent;
	font-size: 14px;
	color: #111827;
`;

const Select = styled.select`
	background: white;
	border: 1px solid #e2e8f0;
	border-radius: 10px;
	padding: 10px 12px;
	font-size: 14px;
	color: #111827;
`;

const Grid = styled.div`
	display: grid;
	grid-template-columns: 3fr 2fr;
	gap: 16px;
`;

const Card = styled.div`
	background: white;
	border: 1px solid #e2e8f0;
	border-radius: 12px;
	box-shadow: 0 4px 6px rgba(0,0,0,0.06);
`;

const ListHeader = styled.div`
	display: grid;
	grid-template-columns: 2fr 1fr 1fr 120px;
	gap: 12px;
	padding: 12px 16px;
	border-bottom: 1px solid #f1f5f9;
	font-size: 12px;
	color: #64748b;
	font-weight: 600;
`;

const Row = styled.div`
	display: grid;
	grid-template-columns: 2fr 1fr 1fr 120px;
	gap: 12px;
	padding: 12px 16px;
	border-bottom: 1px solid #f8fafc;
	align-items: center;
	cursor: pointer;

	&:hover {
		background: #f9fafb;
	}
`;

const Cell = styled.div`
	font-size: 14px;
	color: #1f2937;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`;

const ActionsCell = styled.div`
	display: flex;
	justify-content: flex-end;
	gap: 8px;
`;

const IconButton = styled.button`
	background: white;
	border: 1px solid #e5e7eb;
	border-radius: 10px;
	padding: 8px;
	color: #111827;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		background: #f3f4f6;
	}
`;

const DetailHeader = styled.div`
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 16px;
	border-bottom: 1px solid #f1f5f9;
`;

const DetailTitle = styled.div`
	font-size: 16px;
	font-weight: 700;
	color: #111827;
`;

const DetailBody = styled.div`
	display: grid;
	gap: 12px;
	padding: 16px;
`;

const Field = styled.div`
	display: grid;
	grid-template-columns: 120px 1fr;
	gap: 12px;
	align-items: center;
`;

const FieldLabel = styled.div`
	font-size: 12px;
	color: #64748b;
	font-weight: 600;
`;

const FieldValue = styled.div`
	font-size: 14px;
	color: #111827;
`;

const SectionTitle = styled.div`
	font-size: 13px;
	font-weight: 700;
	color: #334155;
	padding: 8px 16px;
	border-top: 1px solid #f1f5f9;
	background: #fafafa;
`;

const Purchases = styled.div`
	max-height: 360px;
	overflow: auto;
`;

const PurchaseRow = styled.div`
	display: grid;
	grid-template-columns: 1fr 1fr 1fr;
	gap: 12px;
	padding: 10px 16px;
	border-bottom: 1px solid #f8fafc;
`;

const EmptyState = styled.div`
	text-align: center;
	color: #64748b;
	padding: 24px;
`;

const Pagination = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 12px 16px;
`;

const PageButton = styled.button`
	background: white;
	border: 1px solid #e2e8f0;
	border-radius: 8px;
	padding: 8px 12px;
	cursor: pointer;
	color: #111827;
	transition: all 0.2s ease;

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
`;

const Customers = () => {
	const [customers, setCustomers] = useState([]);
	const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
	const [search, setSearch] = useState('');
	const [loading, setLoading] = useState(false);
	const [selectedCustomer, setSelectedCustomer] = useState(null);
	const [detailLoading, setDetailLoading] = useState(false);

	const loadCustomers = useCallback(async (page, searchText, limit = 10) => {
		try {
			setLoading(true);
			const response = await customersAPI.getCustomers({ page, limit, search: searchText || '' });
			setCustomers(response.data.customers || []);
			setPagination(response.data.pagination || { page, limit, total: 0, pages: 0 });
		} catch (error) {
			console.error('Failed to load customers', error);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		const t = setTimeout(() => {
			loadCustomers(1, search, pagination.limit);
		}, 300);
		return () => clearTimeout(t);
	}, [search, pagination.limit, loadCustomers]);

	const selectCustomer = async (customerId) => {
		try {
			setDetailLoading(true);
			const response = await customersAPI.getCustomer(customerId);
			setSelectedCustomer(response.data);
		} catch (error) {
			console.error('Failed to load customer', error);
		} finally {
			setDetailLoading(false);
		}
	};

	const handleDelete = async (customerId) => {
		if (!window.confirm('Delete this customer?')) return;
		try {
			await customersAPI.deleteCustomer(customerId);
			if (selectedCustomer?.customer?._id === customerId) setSelectedCustomer(null);
			await loadCustomers(pagination.page, search, pagination.limit);
		} catch (error) {
			alert(error.response?.data?.error || 'Failed to delete customer');
		}
	};

	return (
		<Container>
			<Header>
				<Title>Customers</Title>
				<Actions>
					<RefreshButton onClick={() => loadCustomers(pagination.page, search, pagination.limit)}>
						<FiRefreshCw /> Refresh
					</RefreshButton>
				</Actions>
			</Header>

			<Toolbar>
				<SearchBox>
					<FiSearch color="#64748b" />
					<SearchInput
						placeholder="Search by name, email or phone..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</SearchBox>
				<Select value={pagination.limit} onChange={(e) => {
					const newLimit = Number(e.target.value);
					setPagination(p => ({ ...p, limit: newLimit }));
					loadCustomers(1, search, newLimit);
				}}>
					<option value={10}>10 / page</option>
					<option value={25}>25 / page</option>
					<option value={50}>50 / page</option>
				</Select>
				<div />
			</Toolbar>

			<Grid>
				<Card>
					<ListHeader>
						<div>Name</div>
						<div>Email</div>
						<div>Phone</div>
						<div style={{ textAlign: 'right' }}>Actions</div>
					</ListHeader>
					<div>
						{loading ? (
							<EmptyState>Loading customers…</EmptyState>
						) : customers.length === 0 ? (
							<EmptyState>No customers found</EmptyState>
						) : (
							customers.map((c) => (
								<Row key={c._id || c.id} onClick={() => selectCustomer(c._id || c.id)}>
									<Cell>{c.name}</Cell>
									<Cell>{c.email || '-'}</Cell>
									<Cell>{c.phone || '-'}</Cell>
									<ActionsCell onClick={(e) => e.stopPropagation()}>
										<IconButton title="Edit"><FiEdit2 /></IconButton>
										<IconButton title="Delete" onClick={() => handleDelete(c._id || c.id)}><FiTrash2 /></IconButton>
									</ActionsCell>
								</Row>
							))
						)}
					</div>
					<Pagination>
						<PageButton disabled={pagination.page <= 1} onClick={() => loadCustomers(pagination.page - 1, search, pagination.limit)}>Prev</PageButton>
						<div style={{ color: '#475569', fontSize: 13 }}>Page {pagination.page} of {pagination.pages || 1}</div>
						<PageButton disabled={pagination.page >= (pagination.pages || 1)} onClick={() => loadCustomers(pagination.page + 1, search, pagination.limit)}>Next</PageButton>
					</Pagination>
				</Card>

				<Card>
					{!selectedCustomer ? (
						<EmptyState>Select a customer to view details</EmptyState>
					) : (
						<>
							<DetailHeader>
								<DetailTitle>Customer Details</DetailTitle>
							</DetailHeader>
							{detailLoading ? (
								<EmptyState>Loading details…</EmptyState>
							) : (
								<>
									<DetailBody>
										<Field>
											<FieldLabel><FiUser />&nbsp;Name</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.name}</FieldValue>
										</Field>
										<Field>
											<FieldLabel><FiMail />&nbsp;Email</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.email || '-'}</FieldValue>
										</Field>
										<Field>
											<FieldLabel><FiPhone />&nbsp;Phone</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.phone || '-'}</FieldValue>
										</Field>
										<Field>
											<FieldLabel><FiMapPin />&nbsp;Address</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.address || '-'}</FieldValue>
										</Field>
										<Field>
											<FieldLabel>Loyalty Points</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.loyalty_points ?? 0}</FieldValue>
										</Field>
										<Field>
											<FieldLabel>Total Purchases</FieldLabel>
											<FieldValue>{selectedCustomer.customer?.total_purchases ?? 0}</FieldValue>
										</Field>
										<Field>
											<FieldLabel>Total Spent</FieldLabel>
											<FieldValue>${(selectedCustomer.customer?.total_spent ?? 0).toFixed ? (selectedCustomer.customer?.total_spent ?? 0).toFixed(2) : selectedCustomer.customer?.total_spent}</FieldValue>
										</Field>
									</DetailBody>

									<SectionTitle>Recent Purchases</SectionTitle>
									<Purchases>
										{(selectedCustomer.recent_purchases || []).length === 0 ? (
											<EmptyState>No recent purchases</EmptyState>
										) : (
											(selectedCustomer.recent_purchases || []).map((p) => (
												<PurchaseRow key={p.id}>
													<div>#{p.sale_number}</div>
													<div>${p.total_amount.toFixed ? p.total_amount.toFixed(2) : p.total_amount}</div>
													<div>{new Date(p.created_at).toLocaleString()}</div>
												</PurchaseRow>
											))
										)}
									</Purchases>
								</>
							)}
						</>
					)}
				</Card>
			</Grid>
		</Container>
	);
};

export default Customers;


